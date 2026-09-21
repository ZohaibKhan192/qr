"use client";

import { useState } from "react";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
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
      <Tabs
        value={category}
        onValueChange={(value) => setCategory(value as FaqCategory | typeof ALL)}
      >
        <TabsList className="h-auto flex-wrap justify-start">
          {[ALL, ...FAQ_CATEGORIES].map((value) => (
            <TabsTrigger key={value} value={value}>
              {value}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      <Accordion className="mt-8">
        {visible.map((faq) => (
          <AccordionItem key={faq.question} value={faq.question}>
            <AccordionTrigger>{faq.question}</AccordionTrigger>
            <AccordionContent>{faq.answer}</AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </div>
  );
}
