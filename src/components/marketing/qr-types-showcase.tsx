import Link from "next/link";
import { QR_TYPES } from "@/constants/qr-types";

const TONES = [
  "bg-brand-accent/15 text-brand-accent",
  "bg-brand-info/10 text-brand-info",
  "bg-brand-success/10 text-brand-success",
  "bg-brand-highlight/30 text-foreground",
] as const;

export function QrTypesShowcase() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="flex items-end justify-between gap-4">
        <div>
          <p className="font-bold text-brand-accent">Pick the right format</p>
          <h2 className="mt-1 max-w-2xl text-3xl font-bold tracking-tight sm:text-4xl">
            Nine ways to connect the real world.
          </h2>
        </div>
      </div>
      <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {QR_TYPES.map((qrType, index) => (
          <Link
            key={qrType.value}
            href={`/qr/${qrType.value}`}
            className="group rounded-3xl border-2 border-primary/10 bg-card p-5 text-left transition-all hover:-translate-y-1 hover:border-brand-accent/50"
          >
            <span
              className={`grid size-12 place-items-center rounded-xl ${TONES[index % TONES.length]}`}
            >
              <qrType.icon className="size-5" aria-hidden="true" />
            </span>
            <h3 className="mt-4 text-xl font-bold">{qrType.label}</h3>
            <p className="mt-1 text-sm font-medium text-muted-foreground">{qrType.description}</p>
          </Link>
        ))}
      </div>
    </section>
  );
}
