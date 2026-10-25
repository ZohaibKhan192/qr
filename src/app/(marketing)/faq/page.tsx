import type { Metadata } from "next";
import { FaqBrowser } from "@/components/marketing/faq-browser";
import { PageHeader } from "@/components/marketing/page-header";
import { AdSlot } from "@/components/ads/ad-slot";

export const metadata: Metadata = {
  title: "FAQ",
  description: "Answers about free QR codes, supported types, printing, scanning, and privacy.",
};

export default function FaqPage() {
  return (
    <>
      <PageHeader
        crumbs={[{ href: "/", label: "Home" }, { label: "FAQ" }]}
        title="Frequently asked questions"
        description="Filter by topic, or browse everything below."
      />
      <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
        <FaqBrowser />
        <AdSlot placement="content" className="mt-12" />
      </div>
    </>
  );
}
