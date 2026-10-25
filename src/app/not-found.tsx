import Link from "next/link";
import { Button } from "@/components/ui/button";
import { MarketingHeader } from "@/components/layout/marketing-header";
import { MarketingFooter } from "@/components/layout/marketing-footer";
import { QrArt } from "@/components/marketing/qr-art";

export default function NotFound() {
  return (
    <div className="flex min-h-svh flex-col">
      <MarketingHeader />
      <main className="mx-auto flex max-w-xl flex-1 flex-col items-center justify-center px-4 py-20 text-center">
        <div className="relative">
          <QrArt seed={404} className="size-36 text-foreground/15" />
          <span className="absolute inset-0 grid place-items-center font-heading text-5xl font-extrabold">404</span>
        </div>
        <h1 className="mt-8 text-3xl font-extrabold">This code leads nowhere.</h1>
        <p className="mt-2 text-muted-foreground">The page you&apos;re looking for doesn&apos;t exist.</p>
        <Button variant="brand" size="lg" className="mt-7" render={<Link href="/" />}>
          Back to the generator
        </Button>
      </main>
      <MarketingFooter />
    </div>
  );
}
