import { cn } from "cn";

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "center",
  className,
}: {
  eyebrow: string;
  title: string;
  description?: string;
  align?: "center" | "left";
  className?: string;
}) {
  return (
    <div className={cn(align === "center" ? "mx-auto max-w-2xl text-center" : "max-w-2xl", className)}>
      <p className="text-sm font-bold tracking-[0.14em] text-brand-accent uppercase">{eyebrow}</p>
      <h2 className="mt-2 text-balance text-3xl font-extrabold sm:text-4xl">{title}</h2>
      {description && <p className="mt-3 text-balance text-muted-foreground">{description}</p>}
    </div>
  );
}
