import { Hero } from "@/components/marketing/hero";
import { FeatureHighlights } from "@/components/marketing/feature-highlights";
import { QrTypesShowcase } from "@/components/marketing/qr-types-showcase";
import { DynamicCtaBanner } from "@/components/marketing/dynamic-cta-banner";
import { UseCases } from "@/components/marketing/use-cases";
import { TrustSection } from "@/components/marketing/trust-section";
import { FaqSection } from "@/components/marketing/faq-section";

export default function HomePage() {
  return (
    <>
      <Hero />
      <FeatureHighlights />
      <QrTypesShowcase />
      <DynamicCtaBanner />
      <UseCases />
      <TrustSection />
      <FaqSection />
    </>
  );
}
