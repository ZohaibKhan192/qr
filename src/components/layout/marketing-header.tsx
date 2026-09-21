import Link from "next/link";
import { Button } from "@/components/ui/button";
import { SiteLogo } from "./site-logo";
import { MobileNav } from "./mobile-nav";
import { getSession } from "@/lib/auth/dal";

export async function MarketingHeader() {
  const session = await getSession();

  return (
    <header className="sticky top-0 z-40 border-b bg-background/95 backdrop-blur supports-backdrop-filter:bg-background/80">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <SiteLogo />

        <nav className="hidden items-center gap-1 font-semibold md:flex" aria-label="Primary">
          <Link href="/" className="rounded-full px-4 py-2 text-sm transition-colors hover:bg-muted">
            Home
          </Link>
          <Link
            href="/create"
            className="rounded-full px-4 py-2 text-sm transition-colors hover:bg-muted"
          >
            Create a QR Code
          </Link>
          <Link href="/qr" className="rounded-full px-4 py-2 text-sm transition-colors hover:bg-muted">
            Guides
          </Link>
          <Link href="/faq" className="rounded-full px-4 py-2 text-sm transition-colors hover:bg-muted">
            FAQ
          </Link>
        </nav>

        <div className="hidden items-center gap-2 md:flex">
          {session ? (
            <Button variant="brand" render={<Link href="/dashboard" />}>
              Dashboard
            </Button>
          ) : (
            <>
              <Button variant="ghost" render={<Link href="/login" />}>
                Log in
              </Button>
              <Button variant="brand" render={<Link href="/signup" />}>
                Sign up free
              </Button>
            </>
          )}
        </div>

        <MobileNav isAuthenticated={session != null} />
      </div>
    </header>
  );
}
