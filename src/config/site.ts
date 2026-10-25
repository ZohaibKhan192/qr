import { env } from "@/lib/env";

/**
 * Brand details in one place — the name is a placeholder, so renaming the
 * product should only ever mean editing this file (and `public/` assets).
 */
export const SITE = {
  name: "QRForge",
  tagline: "Free QR codes that never expire",
  description:
    "Make free QR codes with your logo and colors. No sign-up, no watermark, and they never expire - generated right in your browser.",
  url: env.NEXT_PUBLIC_APP_URL,
  /** Shown on the privacy/terms pages. Replace with a real inbox before launch. */
  contactEmail: "hello@example.com",
} as const;

export const PRIMARY_NAV = [
  { href: "/", label: "Home" },
  { href: "/create", label: "Generator" },
  { href: "/qr", label: "QR types" },
  { href: "/faq", label: "FAQ" },
] as const;
