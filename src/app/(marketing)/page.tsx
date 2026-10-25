import { Hero } from "@/components/marketing/hero";
import { HowItWorks } from "@/components/marketing/how-it-works";
import { Comparison } from "@/components/marketing/comparison";
import { QrTypesShowcase } from "@/components/marketing/qr-types-showcase";
import { UseCases } from "@/components/marketing/use-cases";
import { FaqSection } from "@/components/marketing/faq-section";
import { FinalCta } from "@/components/marketing/final-cta";
import { AdSlot } from "@/components/ads/ad-slot";

export default function HomePage() {
  return (
    <>
      <Hero />
      <AdSlot placement="home-top" className="mx-auto mt-14 max-w-5xl px-4 sm:px-6" />
      <HowItWorks />
      <Comparison />
      <QrTypesShowcase />
      <UseCases />
      <AdSlot placement="home-middle" className="mx-auto mt-16 max-w-5xl px-4 sm:px-6" />
      <FaqSection />
      <FinalCta />
    </>
  );
}
