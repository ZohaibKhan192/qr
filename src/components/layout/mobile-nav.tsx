"use client";

import { useState } from "react";
import Link from "next/link";
import { Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { SiteLogo } from "./site-logo";

interface MobileNavProps {
  isAuthenticated: boolean;
}

export function MobileNav({ isAuthenticated }: MobileNavProps) {
  const [open, setOpen] = useState(false);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger
        render={
          <Button variant="ghost" size="icon" aria-label="Open menu" className="md:hidden" />
        }
      >
        <Menu className="size-5" aria-hidden="true" />
      </SheetTrigger>
      <SheetContent side="right" className="w-72">
        <SheetHeader>
          <SheetTitle>
            <SiteLogo />
          </SheetTitle>
        </SheetHeader>
        <nav className="flex flex-col gap-1 px-4" aria-label="Mobile">
          <Link
            href="/"
            className="rounded-md px-3 py-2 text-sm font-medium hover:bg-muted"
            onClick={() => setOpen(false)}
          >
            Home
          </Link>
          <Link
            href="/create"
            className="rounded-md px-3 py-2 text-sm font-medium hover:bg-muted"
            onClick={() => setOpen(false)}
          >
            Create a QR Code
          </Link>
          <Link
            href="/qr"
            className="rounded-md px-3 py-2 text-sm font-medium hover:bg-muted"
            onClick={() => setOpen(false)}
          >
            Guides
          </Link>
          <Link
            href="/faq"
            className="rounded-md px-3 py-2 text-sm font-medium hover:bg-muted"
            onClick={() => setOpen(false)}
          >
            FAQ
          </Link>
          {isAuthenticated ? (
            <Link
              href="/dashboard"
              className="rounded-md px-3 py-2 text-sm font-medium hover:bg-muted"
              onClick={() => setOpen(false)}
            >
              Dashboard
            </Link>
          ) : (
            <>
              <Link
                href="/login"
                className="rounded-md px-3 py-2 text-sm font-medium hover:bg-muted"
                onClick={() => setOpen(false)}
              >
                Log in
              </Link>
              <Link
                href="/signup"
                className="rounded-md px-3 py-2 text-sm font-medium hover:bg-muted"
                onClick={() => setOpen(false)}
              >
                Sign up
              </Link>
            </>
          )}
        </nav>
      </SheetContent>
    </Sheet>
  );
}
