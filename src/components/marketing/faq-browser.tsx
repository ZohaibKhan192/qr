"use client";

import { useState } from "react";
import { cn } from "cn";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { FAQ_CATEGORIES, FAQ_ITEMS, type FaqCategory } from "@/content/faq";

const ALL = "All" as const;

export function FaqBrowser() {
  const [category, setCategory] = useState<FaqCategory | typeof ALL>(ALL);

  const visible =
    category === ALL ? FAQ_ITEMS : FAQ_ITEMS.filter((item) => item.category === category);

  return (
    <div>
      <div role="group" aria-label="Filter by topic" className="flex flex-wrap gap-2">
        {[ALL, ...FAQ_CATEGORIES].map((value) => (
          <button
            key={value}
            type="button"
            aria-pressed={category === value}
            onClick={() => setCategory(value)}
            className={cn(
              "cursor-pointer rounded-full border px-4 py-1.5 text-sm font-semibold transition-colors focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none",
              category === value
                ? "border-primary bg-primary text-primary-foreground"
                : "bg-card text-muted-foreground hover:text-foreground",
            )}
          >
            {value}
          </button>
        ))}
      </div>

      <div className="mt-8 rounded-3xl border border-border/80 bg-card px-5 py-2 shadow-soft sm:px-7">
        <Accordion>
          {visible.map((faq) => (
            <AccordionItem key={faq.question} value={faq.question}>
              <AccordionTrigger className="py-4 text-base font-semibold">{faq.question}</AccordionTrigger>
              <AccordionContent className="text-muted-foreground">{faq.answer}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </div>
  );
}
