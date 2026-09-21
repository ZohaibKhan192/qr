import { Image as ImageIcon, QrCode, RefreshCcw } from "lucide-react";
import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

const FEATURES = [
  {
    icon: QrCode,
    title: "Static QR",
    badge: "Free forever",
    badgeVariant: "accent",
    description:
      "Create a QR code for a URL, Wi-Fi network, contact card, and more. Download PNG or SVG instantly - no account needed.",
  },
  {
    icon: ImageIcon,
    title: "Logo QR",
    badge: "Free forever",
    badgeVariant: "accent",
    description:
      "Add your own logo or brand image to a QR code without paying, and without a watermark. Scan reliability stays front and center.",
  },
  {
    icon: RefreshCcw,
    title: "Dynamic QR",
    badge: "Sign up required",
    badgeVariant: "secondary",
    description:
      "Printed it already? Change the destination anytime without reprinting, and see scan activity over time.",
  },
] as const;

export function FeatureHighlights() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="grid gap-6 sm:grid-cols-3">
        {FEATURES.map((feature) => (
          <Card key={feature.title}>
            <CardHeader>
              <div className="flex items-center justify-between">
                <span className="flex size-10 items-center justify-center rounded-lg bg-brand-accent/10 text-brand-accent">
                  <feature.icon className="size-5" aria-hidden="true" />
                </span>
                <Badge variant={feature.badgeVariant}>{feature.badge}</Badge>
              </div>
              <CardTitle className="pt-2 text-lg">{feature.title}</CardTitle>
              <CardDescription>{feature.description}</CardDescription>
            </CardHeader>
          </Card>
        ))}
      </div>
    </section>
  );
}
