import { Check, X } from "lucide-react";
import { SITE } from "@/config/site";
import { SectionHeading } from "./section-heading";

const ROWS = [
  { feature: "Codes keep working forever", them: false, us: true },
  { feature: "No account or email required", them: false, us: true },
  { feature: "No watermark on downloads", them: false, us: true },
  { feature: "Your logo and brand colors", them: "Paid", us: true },
  { feature: "High-resolution PNG and SVG", them: "Paid", us: true },
  { feature: "Content never leaves your device", them: false, us: true },
] as const;

function Cell({ value }: { value: boolean | string }) {
  if (typeof value === "string") {
    return <span className="text-sm font-semibold text-muted-foreground">{value}</span>;
  }
  return value ? (
    <span className="mx-auto grid size-7 place-items-center rounded-full bg-brand-accent text-brand-accent-foreground">
      <Check className="size-4" aria-label="Yes" strokeWidth={3} />
    </span>
  ) : (
    <span className="mx-auto grid size-7 place-items-center rounded-full bg-destructive/10 text-destructive">
      <X className="size-4" aria-label="No" strokeWidth={3} />
    </span>
  );
}

/**
 * The pitch: plenty of "free" generators hand out codes that silently stop
 * working after a trial, or that bounce through their own redirect links.
 * A static code encodes your content directly, so there is nothing to expire.
 */
export function Comparison() {
  return (
    <section className="border-y bg-muted/40">
      <div className="mx-auto grid max-w-6xl gap-12 px-4 py-20 sm:px-6 lg:grid-cols-[1fr_1.1fr] lg:items-center lg:px-8">
        <div>
          <SectionHeading
            align="left"
            eyebrow="Why it's different"
            title="Skip the free-trial QR trap."
            description="Many “free” generators make codes that route through their servers - then stop working when a trial ends. Ours encode your content directly into the pattern. No middleman, nothing to expire, nothing to pay."
          />
          <p className="mt-6 text-sm text-muted-foreground">
            {SITE.name} is paid for by the ads you see on this site - that&apos;s the entire
            business model.
          </p>
        </div>

        <div className="overflow-hidden rounded-3xl border border-border/80 bg-card shadow-soft">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b text-sm">
                <th scope="col" className="px-5 py-4 font-semibold text-muted-foreground">
                  <span className="sr-only">Feature</span>
                </th>
                <th scope="col" className="w-24 px-2 py-4 text-center font-semibold text-muted-foreground">
                  Typical &ldquo;free&rdquo;
                </th>
                <th scope="col" className="w-24 bg-brand-accent/8 px-2 py-4 text-center font-heading font-extrabold">
                  {SITE.name}
                </th>
              </tr>
            </thead>
            <tbody>
              {ROWS.map((row) => (
                <tr key={row.feature} className="border-b last:border-0">
                  <th scope="row" className="px-5 py-3.5 text-sm font-semibold">
                    {row.feature}
                  </th>
                  <td className="px-2 py-3.5 text-center">
                    <Cell value={row.them} />
                  </td>
                  <td className="bg-brand-accent/8 px-2 py-3.5 text-center">
                    <Cell value={row.us} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
