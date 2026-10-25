import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { QrArt } from "./qr-art";

export function FinalCta() {
  return (
    <section className="mx-auto max-w-6xl px-4 pb-20 sm:px-6 lg:px-8">
      <div className="relative overflow-hidden rounded-[2rem] bg-brand-accent p-8 text-brand-accent-foreground sm:p-12">
        <QrArt
          seed={53}
          className="absolute top-1/2 -right-10 size-72 -translate-y-1/2 rotate-12 text-black/10 dark:text-white/15"
        />
        <div className="relative max-w-xl">
          <h2 className="text-balance text-3xl font-extrabold sm:text-4xl">
            Your next QR code is about ten seconds away.
          </h2>
          <p className="mt-3 opacity-85">Free today, free tomorrow, still scanning in ten years.</p>
          <Button size="lg" variant="highlight" className="mt-7" render={<Link href="/create" />}>
            Start creating
            <ArrowRight aria-hidden="true" />
          </Button>
        </div>
      </div>
    </section>
  );
}
