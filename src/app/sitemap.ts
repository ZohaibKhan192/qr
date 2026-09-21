import type { MetadataRoute } from "next";
import { env } from "@/lib/env";
import { QR_TYPES } from "@/constants/qr-types";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = env.NEXT_PUBLIC_APP_URL;

  return [
    { url: base, changeFrequency: "weekly", priority: 1 },
    { url: `${base}/create`, changeFrequency: "weekly", priority: 0.9 },
    { url: `${base}/qr`, changeFrequency: "monthly", priority: 0.7 },
    ...QR_TYPES.map((qrType) => ({
      url: `${base}/qr/${qrType.value}`,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
    { url: `${base}/faq`, changeFrequency: "monthly", priority: 0.5 },
    { url: `${base}/login`, changeFrequency: "monthly", priority: 0.3 },
    { url: `${base}/signup`, changeFrequency: "monthly", priority: 0.3 },
  ];
}
