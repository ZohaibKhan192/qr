import type { Metadata } from "next";
import { Figtree, Outfit, Geist_Mono } from "next/font/google";
import { ThemeProvider } from "@/components/theme-provider";
import { Toaster } from "@/components/ui/sonner";
import { env } from "@/lib/env";
import "./globals.css";

const figtree = Figtree({
  variable: "--font-body",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const outfit = Outfit({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["600", "700", "800"],
});

export const metadata: Metadata = {
  metadataBase: new URL(env.NEXT_PUBLIC_APP_URL),
  title: {
    default: "QRForge - Free QR Codes, No Watermark",
    template: "%s - QRForge",
  },
  description:
    "Create free QR codes with your logo, no watermark, no account required. Upgrade to Dynamic QR to change destinations later and track scans.",
  icons: { icon: "/favicon.ico" },
  openGraph: {
    type: "website",
    siteName: "QRForge",
    title: "QRForge - Free QR Codes, No Watermark",
    description:
      "Create free QR codes with your logo, no watermark, no account required. Upgrade to Dynamic QR to change destinations later and track scans.",
  },
  twitter: {
    card: "summary",
    title: "QRForge - Free QR Codes, No Watermark",
    description:
      "Create free QR codes with your logo, no watermark, no account required.",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${figtree.variable} ${geistMono.variable} ${outfit.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <ThemeProvider attribute="class" defaultTheme="light" forcedTheme="light" disableTransitionOnChange>
          {children}
          <Toaster />
        </ThemeProvider>
      </body>
    </html>
  );
}
