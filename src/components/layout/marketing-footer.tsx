import Link from "next/link";
import { QR_TYPES } from "@/constants/qr-types";
import { SITE } from "@/config/site";
import { SiteLogo } from "./site-logo";

const COLUMNS = [
  {
    title: "Product",
    links: [
      { href: "/create", label: "QR code generator" },
      { href: "/qr", label: "All QR types" },
      { href: "/faq", label: "FAQ" },
    ],
  },
  {
    title: "Popular",
    links: QR_TYPES.slice(0, 4).map((qrType) => ({
      href: `/create?type=${qrType.value}`,
      label: `${qrType.label} QR`,
    })),
  },
  {
    title: "Legal",
    links: [
      { href: "/privacy", label: "Privacy policy" },
      { href: "/terms", label: "Terms of use" },
    ],
  },
] as const;

export function MarketingFooter() {
  return (
    <footer className="mt-auto bg-ink text-ink-foreground">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-[1.4fr_repeat(3,1fr)] lg:px-8">
        <div className="space-y-3">
          <SiteLogo />
          <p className="max-w-xs text-sm text-ink-muted">
            Free QR codes with your logo and colors. No sign-up, no watermark, no expiry - made
            right in your browser.
          </p>
        </div>

        {COLUMNS.map((column) => (
          <nav key={column.title} aria-label={column.title} className="space-y-3">
            <p className="text-xs font-bold tracking-[0.16em] text-ink-muted uppercase">
              {column.title}
            </p>
            <ul className="space-y-2 text-sm">
              {column.links.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="transition-colors hover:text-brand-highlight">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-5 text-xs text-ink-muted sm:flex-row sm:justify-between sm:px-6 lg:px-8">
          <p>
            © {new Date().getFullYear()} {SITE.name}. Free forever, supported by ads.
          </p>
          <p>QR Code is a registered trademark of DENSO WAVE INCORPORATED.</p>
        </div>
      </div>
    </footer>
  );
}
