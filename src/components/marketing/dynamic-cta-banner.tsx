import Link from "next/link";
import { Button } from "@/components/ui/button";

export function DynamicCtaBanner() {
  return (
    <section className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
      <div className="grid gap-6 rounded-[2rem] bg-primary p-7 text-primary-foreground sm:p-10 lg:grid-cols-[1fr_auto] lg:items-center">
        <div>
          <p className="font-bold text-brand-highlight">Already printed it?</p>
          <h2 className="mt-2 max-w-2xl text-3xl font-bold tracking-tight sm:text-4xl">
            Change the destination, not the code.
          </h2>
          <p className="mt-3 max-w-2xl text-primary-foreground/70">
            Dynamic QR codes let you update links and understand scan activity without reprinting
            a thing. Free plan includes up to 10 active dynamic codes.
          </p>
        </div>
        <Button size="lg" variant="highlight" render={<Link href="/signup" />}>
          Create dynamic QR
        </Button>
      </div>
    </section>
  );
}
