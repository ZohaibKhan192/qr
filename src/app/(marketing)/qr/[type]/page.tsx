import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { Button } from "@/components/ui/button";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { StaticDynamicCallout } from "@/components/marketing/static-dynamic-callout";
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
    title: `${qrType.label} QR Code Guide`,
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

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
      <nav className="flex items-center gap-1.5 text-sm text-muted-foreground" aria-label="Breadcrumb">
        <Link href="/" className="hover:text-foreground">
          Home
        </Link>
        <span aria-hidden="true">/</span>
        <Link href="/qr" className="hover:text-foreground">
          Guides
        </Link>
        <span aria-hidden="true">/</span>
        <span className="text-foreground">{qrType.label}</span>
      </nav>

      <div className="mt-4 space-y-3">
        <span className="flex size-12 items-center justify-center rounded-lg bg-brand-accent/10 text-brand-accent">
          <qrType.icon className="size-6" aria-hidden="true" />
        </span>
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
          {qrType.label} QR code
        </h1>
        <p className="text-lg text-muted-foreground">{guide.tagline}</p>
      </div>

      <p className="mt-6 text-muted-foreground">{guide.whatItIs}</p>

      <div className="mt-6">
        <Button render={<Link href={`/create?type=${qrType.value}`} />}>
          Create a {qrType.label} QR code
        </Button>
      </div>

      <section className="mt-10">
        <h2 className="text-lg font-semibold">What you&apos;ll need</h2>
        <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-muted-foreground">
          {guide.fields.map((field) => (
            <li key={field}>{field}</li>
          ))}
        </ul>
      </section>

      <section className="mt-10">
        <h2 className="text-lg font-semibold">Steps</h2>
        <ol className="mt-3 space-y-3 text-sm text-muted-foreground">
          {guide.steps.map((step, index) => (
            <li key={step} className="flex gap-3">
              <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-medium text-foreground">
                {index + 1}
              </span>
              <span>{step}</span>
            </li>
          ))}
        </ol>
      </section>

      <StaticDynamicCallout />

      <section className="mt-10">
        <h2 className="text-lg font-semibold">Best practices</h2>
        <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-muted-foreground">
          {guide.bestPractices.map((tip) => (
            <li key={tip}>{tip}</li>
          ))}
        </ul>
      </section>

      <section className="mt-10">
        <h2 className="text-lg font-semibold">Troubleshooting</h2>
        <Accordion className="mt-3">
          {guide.troubleshooting.map((item) => (
            <AccordionItem key={item.question} value={item.question}>
              <AccordionTrigger>{item.question}</AccordionTrigger>
              <AccordionContent>{item.answer}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </section>

      <p className="mt-10 text-sm text-muted-foreground">
        Still stuck? Check the{" "}
        <Link href="/faq" className="underline underline-offset-4 hover:text-foreground">
          full FAQ
        </Link>
        .
      </p>
    </div>
  );
}
