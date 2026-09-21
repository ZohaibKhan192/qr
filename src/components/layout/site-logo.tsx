import Link from "next/link";
import { cn } from "cn";

export function SiteLogo({ className, href = "/" }: { className?: string; href?: string }) {
  return (
    <Link
      href={href}
      className={cn(
        "inline-flex items-center gap-2.5 font-heading text-base font-extrabold tracking-tight",
        className,
      )}
    >
      <span className="grid size-8 shrink-0 place-items-center rounded-xl bg-brand-accent shadow-[0_3px_0_var(--shadow-brand)]">
        <span className="grid size-3.5 grid-cols-2 gap-0.5 rounded-[3px] bg-card p-[3px]" aria-hidden="true">
          <i className="rounded-[1px] bg-brand-accent" />
          <i className="rounded-[1px] bg-brand-accent" />
          <i className="rounded-[1px] bg-brand-accent" />
          <i className="rounded-[1px] bg-brand-accent" />
        </span>
      </span>
      QRForge
    </Link>
  );
}
