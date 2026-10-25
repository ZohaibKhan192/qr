import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowRight, CheckCircle2, Lightbulb } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { PageHeader } from "@/components/marketing/page-header";
import { AdSlot } from "@/components/ads/ad-slot";
import { QR_TYPES } from "@/constants/qr-types";
import { QR_GUIDES } from "@/content/qr-guides";
import type { QRType } from "@/types/qr";

export const dynamicParams = false;

export function generateStaticParams() {
  return QR_TYPES.map((qrType) => ({ type: qrType.value }));
}

interface PageProps {
  params: Promise<{ type: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { type } = await params;
  const qrType = QR_TYPES.find((t) => t.value === type);
  const guide = QR_GUIDES[type as QRType];
  if (!qrType || !guide) {
    return {};
  }
  return {
    title: `${qrType.label} QR Code Generator & Guide`,
    description: guide.whatItIs,
  };
}

export default async function QrGuidePage({ params }: PageProps) {
  const { type } = await params;
  const qrType = QR_TYPES.find((t) => t.value === type);
  const guide = QR_GUIDES[type as QRType];

  if (!qrType || !guide) {
    notFound();
  }

  const createHref = `/create?type=${qrType.value}`;

  return (
    <>
      <PageHeader
        crumbs={[
          { href: "/", label: "Home" },
          { href: "/qr", label: "QR types" },
          { label: qrType.label },
        ]}
        title={`${qrType.label} QR code`}
        description={guide.tagline}
        icon={<qrType.icon className="size-6" aria-hidden="true" />}
      >
        <Button size="lg" variant="highlight" className="mt-7" render={<Link href={createHref} />}>
          Create a {qrType.label} QR code
          <ArrowRight aria-hidden="true" />
        </Button>
      </PageHeader>

      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:px-6 lg:grid-cols-[minmax(0,1fr)_300px] lg:px-8">
        <article className="min-w-0 space-y-10">
          <p className="text-lg">{guide.whatItIs}</p>

          <section>
            <h2 className="text-xl font-bold">What you&apos;ll need</h2>
            <ul className="mt-4 grid gap-2 sm:grid-cols-2">
              {guide.fields.map((field) => (
                <li key={field} className="flex items-center gap-2.5 rounded-2xl border bg-card px-4 py-3 text-sm font-medium">
                  <CheckCircle2 className="size-4 shrink-0 text-brand-accent" aria-hidden="true" />
                  {field}
                </li>
              ))}
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-bold">Steps</h2>
            <ol className="mt-4 space-y-3">
              {guide.steps.map((step, index) => (
                <li key={step} className="flex gap-3.5">
                  <span className="grid size-7 shrink-0 place-items-center rounded-full bg-primary text-xs font-bold text-primary-foreground">
                    {index + 1}
                  </span>
                  <span className="pt-0.5 text-muted-foreground">{step}</span>
                </li>
              ))}
            </ol>
          </section>

          <section className="rounded-3xl border border-brand-accent/30 bg-accent/50 p-6">
            <h2 className="flex items-center gap-2 text-xl font-bold">
              <Lightbulb className="size-5 text-brand-accent" aria-hidden="true" />
              Best practices
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm">
              {guide.bestPractices.map((tip) => (
                <li key={tip} className="flex gap-2.5">
                  <span className="mt-2 size-1.5 shrink-0 rounded-full bg-brand-accent" aria-hidden="true" />
                  {tip}
                </li>
              ))}
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-bold">Troubleshooting</h2>
            <div className="mt-4 rounded-3xl border border-border/80 bg-card px-5 py-2 shadow-soft sm:px-7">
              <Accordion>
                {guide.troubleshooting.map((item) => (
                  <AccordionItem key={item.question} value={item.question}>
                    <AccordionTrigger className="py-4 text-base font-semibold">{item.question}</AccordionTrigger>
                    <AccordionContent className="text-muted-foreground">{item.answer}</AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </div>
          </section>

          <p className="text-sm text-muted-foreground">
            Still stuck? Check the{" "}
            <Link href="/faq" className="font-semibold text-brand-accent underline-offset-4 hover:underline">
              full FAQ
            </Link>
            .
          </p>
        </article>

        <aside className="space-y-6 lg:sticky lg:top-24 lg:self-start">
          <div className="rounded-3xl bg-ink p-6 text-ink-foreground">
            <p className="font-heading text-lg font-bold">Ready to make one?</p>
            <p className="mt-1 text-sm text-ink-muted">Free, no sign-up, and it never expires.</p>
            <Button variant="highlight" className="mt-4 w-full" render={<Link href={createHref} />}>
              Open the generator
            </Button>
          </div>
          <AdSlot placement="content" shape="rectangle" />
        </aside>
      </div>
    </>
  );
}
