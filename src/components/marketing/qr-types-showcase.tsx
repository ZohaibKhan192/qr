import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { QR_TYPES } from "@/constants/qr-types";
import { SectionHeading } from "./section-heading";

export function QrTypesShowcase() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:px-8">
      <SectionHeading
        eyebrow="Nine formats"
        title="One scan, the right action."
        description="Every type is tuned so phones do the right thing the moment they scan - open a page, join Wi-Fi, save a contact."
      />
      <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {QR_TYPES.map((qrType) => (
          <div
            key={qrType.value}
            className="group relative flex items-start gap-4 rounded-3xl border border-border/80 bg-card p-5 shadow-soft transition-all hover:-translate-y-1 hover:border-brand-accent/50"
          >
            <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-accent text-brand-accent transition-colors group-hover:bg-brand-accent group-hover:text-brand-accent-foreground">
              <qrType.icon className="size-5" aria-hidden="true" />
            </span>
            <div className="min-w-0 flex-1">
              <h3 className="text-lg font-bold">
                <Link href={`/create?type=${qrType.value}`} className="after:absolute after:inset-0">
                  {qrType.label}
                </Link>
              </h3>
              <p className="mt-0.5 text-sm text-muted-foreground">{qrType.description}</p>
              <Link
                href={`/qr/${qrType.value}`}
                className="relative z-10 mt-2 inline-block text-xs font-semibold text-brand-accent underline-offset-4 hover:underline"
              >
                Read the guide
              </Link>
            </div>
            <ArrowUpRight
              className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-brand-accent"
              aria-hidden="true"
            />
          </div>
        ))}
      </div>
    </section>
  );
}
