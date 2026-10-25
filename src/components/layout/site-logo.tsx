import Link from "next/link";
import { cn } from "cn";
import { SITE } from "@/config/site";

/** Three finder-pattern "eyes" plus one lime module - a QR code reduced to its signature. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" className={cn("size-8 shrink-0", className)}>
      <rect width="32" height="32" rx="9" className="fill-brand-accent" />
      <g className="fill-none stroke-white" strokeWidth="2.2">
        <rect x="6.5" y="6.5" width="7" height="7" rx="2" />
        <rect x="18.5" y="6.5" width="7" height="7" rx="2" />
        <rect x="6.5" y="18.5" width="7" height="7" rx="2" />
      </g>
      <rect x="19" y="19" width="6" height="6" rx="1.8" className="fill-brand-highlight" />
    </svg>
  );
}

export function SiteLogo({ className, href = "/" }: { className?: string; href?: string }) {
  return (
    <Link
      href={href}
      className={cn(
        "inline-flex items-center gap-2.5 font-heading text-lg font-extrabold tracking-tight",
        className,
      )}
    >
      <LogoMark />
      {SITE.name}
    </Link>
  );
}
