import Link from "next/link";
import type { Metadata } from "next";
import { FaqBrowser } from "@/components/marketing/faq-browser";

export const metadata: Metadata = {
  title: "FAQ",
  description: "Answers about static vs. dynamic QR codes, supported types, printing, and privacy.",
};

export default function FaqPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
      <nav className="text-sm text-muted-foreground" aria-label="Breadcrumb">
        <Link href="/" className="hover:text-foreground">
          Home
        </Link>
        <span className="mx-1.5" aria-hidden="true">/</span>
        <span className="text-foreground">FAQ</span>
      </nav>

      <div className="mt-4 mb-8 space-y-2">
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
          Frequently asked questions
        </h1>
        <p className="text-muted-foreground">
          Filter by topic, or browse everything below.
        </p>
      </div>
      <FaqBrowser />
    </div>
  );
}
