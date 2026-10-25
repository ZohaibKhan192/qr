import Link from "next/link";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { HIGHLIGHTED_FAQS } from "@/content/faq";
import { SectionHeading } from "./section-heading";

export function FaqSection() {
  return (
    <section className="mx-auto max-w-3xl px-4 py-20 sm:px-6 lg:px-8">
      <SectionHeading eyebrow="FAQ" title="Questions, answered." />
      <div className="mt-10 rounded-3xl border border-border/80 bg-card px-5 py-2 shadow-soft sm:px-7">
        <Accordion>
          {HIGHLIGHTED_FAQS.map((faq) => (
            <AccordionItem key={faq.question} value={faq.question}>
              <AccordionTrigger className="py-4 text-base font-semibold">{faq.question}</AccordionTrigger>
              <AccordionContent className="text-muted-foreground">{faq.answer}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
      <p className="mt-6 text-center text-sm">
        <Link href="/faq" className="font-semibold text-brand-accent underline-offset-4 hover:underline">
          See all questions
        </Link>
      </p>
    </section>
  );
}
