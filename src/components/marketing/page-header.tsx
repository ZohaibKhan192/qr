import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { cn } from "cn";

interface Crumb {
  href?: string;
  label: string;
}

/** Ink title band shared by every inner page, matching the homepage hero. */
export function PageHeader({
  crumbs,
  title,
  description,
  icon,
  className,
  children,
}: {
  crumbs: Crumb[];
  title: string;
  description?: React.ReactNode;
  icon?: React.ReactNode;
  className?: string;
  children?: React.ReactNode;
}) {
  return (
    <div className={cn("relative overflow-hidden bg-ink text-ink-foreground", className)}>
      <div className="absolute inset-0 bg-dots text-white/[0.06]" aria-hidden="true" />
      <div
        className="absolute -top-40 right-0 size-[420px] rounded-full bg-brand-accent/20 blur-3xl"
        aria-hidden="true"
      />
      <div className="relative mx-auto max-w-6xl px-4 pt-10 pb-12 sm:px-6 lg:px-8">
        <nav aria-label="Breadcrumb">
          <ol className="flex flex-wrap items-center gap-1 text-sm text-ink-muted">
            {crumbs.map((crumb, index) => (
              <li key={crumb.label} className="flex items-center gap-1">
                {index > 0 && <ChevronRight className="size-3.5 opacity-60" aria-hidden="true" />}
                {crumb.href ? (
                  <Link href={crumb.href} className="hover:text-ink-foreground">
                    {crumb.label}
                  </Link>
                ) : (
                  <span aria-current="page" className="text-ink-foreground">
                    {crumb.label}
                  </span>
                )}
              </li>
            ))}
          </ol>
        </nav>
        <div className="mt-6 flex items-start gap-4">
          {icon && (
            <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-brand-highlight text-brand-highlight-foreground">
              {icon}
            </span>
          )}
          <div>
            <h1 className="text-balance text-3xl font-extrabold sm:text-4xl">{title}</h1>
            {description && <p className="mt-2 max-w-2xl text-balance text-ink-muted">{description}</p>}
          </div>
        </div>
        {children}
      </div>
    </div>
  );
}
