import { Suspense } from "react";
import { Sparkles } from "lucide-react";
import { QRCreator } from "@/components/qr/qr-creator";
import { getSession } from "@/lib/auth/dal";

export async function Hero() {
  const session = await getSession();

  return (
    <section id="generator" className="mx-auto max-w-6xl px-4 pt-14 pb-20 sm:px-6 lg:px-8 lg:pt-20">
      <div className="text-center">
        <span className="inline-flex items-center gap-2 rounded-full bg-brand-info/10 px-4 py-1.5 text-sm font-bold text-brand-info">
          <Sparkles className="size-4" aria-hidden="true" />
          Free · no watermark · no signup
        </span>
        <h1 className="mx-auto mt-5 max-w-3xl text-balance text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl">
          Forge a QR code in <span className="text-brand-accent">sixty seconds.</span>
        </h1>
        <p className="mx-auto mt-6 max-w-2xl text-balance text-lg text-muted-foreground">
          Pick a type, add your content, and watch it build live. Clean, reliable QR codes with
          no watermark.
        </p>
      </div>

      <div className="mt-12">
        <Suspense>
          <QRCreator isAuthenticated={session != null} />
        </Suspense>
      </div>

      <p className="mt-4 text-center text-sm text-muted-foreground">
        No signup required for static QR codes. No watermark, ever.
      </p>
    </section>
  );
}
