import type { Metadata } from "next";
import { FaqBrowser } from "@/components/marketing/faq-browser";
import { PageHeader } from "@/components/marketing/page-header";
import { AdSlot } from "@/components/ads/ad-slot";

export const metadata: Metadata = {
  title: "FAQ",
  description: "Answers about free QR codes, printing, scanning and privacy.",
};

export default function FaqPage() {
  return (
    <>
      <PageHeader
        crumbs={[{ href: "/", label: "Home" }, { label: "FAQ" }]}
        title="Frequently asked questions"
        description="Everything about making, printing and scanning your QR codes."
      />
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="max-w-3xl">
          <FaqBrowser />
        </div>
        <AdSlot placement="content" className="mt-14" />
      </div>
    </>
  );
}
