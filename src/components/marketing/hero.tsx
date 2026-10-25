import { Suspense } from "react";
import { BadgeCheck, Infinity as InfinityIcon, ShieldOff, UserX } from "lucide-react";
import { QRCreator } from "@/components/qr/qr-creator";
import { QrArt } from "./qr-art";

const PROMISES = [
  { icon: UserX, label: "No sign-up" },
  { icon: ShieldOff, label: "No watermark" },
  { icon: InfinityIcon, label: "Never expires" },
  { icon: BadgeCheck, label: "Unlimited codes" },
] as const;

export function Hero() {
  return (
    <section id="generator" className="relative">
      <div className="relative overflow-hidden bg-ink text-ink-foreground">
        <div className="absolute inset-0 bg-dots text-white/[0.07]" aria-hidden="true" />
        <div
          className="absolute -top-48 left-1/2 size-[640px] -translate-x-1/2 rounded-full bg-brand-accent/25 blur-3xl"
          aria-hidden="true"
        />

        {/* Floating decorative codes, desktop only. */}
        <div className="pointer-events-none absolute inset-0 hidden lg:block" aria-hidden="true">
          <div className="animate-float absolute top-16 left-[6%] rotate-[-10deg] rounded-2xl bg-white/95 p-2.5 shadow-2xl">
            <QrArt seed={11} className="size-20 text-ink" />
          </div>
          <div className="animate-float absolute top-32 right-[7%] rotate-[8deg] rounded-2xl bg-brand-highlight p-2.5 shadow-2xl [animation-delay:-3s]">
            <QrArt seed={29} className="size-16 text-ink" />
          </div>
        </div>

        <div className="relative mx-auto max-w-6xl px-4 pt-14 pb-36 text-center sm:px-6 sm:pt-20 lg:px-8 lg:pb-40">
          <p className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-1.5 text-sm font-semibold text-ink-muted">
            <span className="size-2 rounded-full bg-brand-highlight" aria-hidden="true" />
            100% free QR code generator
          </p>
          <h1 className="mx-auto mt-6 max-w-4xl text-balance text-4xl font-extrabold sm:text-6xl lg:text-7xl">
            Free QR codes. <span className="text-brand-highlight">No catch.</span>
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-balance text-lg text-ink-muted">
            Add your logo and colors and download in high resolution. Your code works forever
            and is made right here in your browser.
          </p>
          <ul className="mx-auto mt-8 flex max-w-2xl flex-wrap justify-center gap-x-6 gap-y-3 text-sm font-semibold">
            {PROMISES.map((promise) => (
              <li key={promise.label} className="flex items-center gap-2">
                <promise.icon className="size-4 text-brand-highlight" aria-hidden="true" />
                {promise.label}
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="relative mx-auto -mt-24 max-w-6xl px-4 sm:px-6 lg:-mt-28 lg:px-8">
        <Suspense>
          <QRCreator />
        </Suspense>
      </div>
    </section>
  );
}
