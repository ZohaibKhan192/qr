import Link from "next/link";
import { SiteLogo } from "./site-logo";

export function MarketingFooter() {
  return (
    <footer className="border-t-2 border-primary/10 bg-card">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-10 sm:px-6 lg:px-8 md:flex-row md:items-center md:justify-between">
        <div className="space-y-2">
          <SiteLogo />
          <p className="max-w-sm text-sm text-muted-foreground">
            Free QR codes, with your logo, no watermark. Upgrade to Dynamic QR when you need to
            change a destination or track scans.
          </p>
        </div>

        <nav
          className="flex flex-wrap gap-x-6 gap-y-2 text-sm font-semibold text-muted-foreground"
          aria-label="Footer"
        >
          <Link href="/" className="hover:text-brand-accent">
            Home
          </Link>
          <Link href="/create" className="hover:text-brand-accent">
            Create a QR Code
          </Link>
          <Link href="/qr" className="hover:text-brand-accent">
            Guides
          </Link>
          <Link href="/faq" className="hover:text-brand-accent">
            FAQ
          </Link>
          <Link href="/login" className="hover:text-brand-accent">
            Log in
          </Link>
          <Link href="/signup" className="hover:text-brand-accent">
            Sign up
          </Link>
        </nav>
      </div>
      <div className="border-t border-primary/10 py-4 text-center text-xs text-muted-foreground">
        © {new Date().getFullYear()} QRForge. All rights reserved.
      </div>
    </footer>
  );
}
