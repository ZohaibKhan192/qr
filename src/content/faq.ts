import { SITE } from "@/config/site";

export const FAQ_CATEGORIES = [
  "Getting Started",
  "QR Code Types",
  "Design & Printing",
  "Privacy & Security",
] as const;

export type FaqCategory = (typeof FAQ_CATEGORIES)[number];

export interface FaqItem {
  question: string;
  answer: string;
  category: FaqCategory;
  /** Shown in the homepage teaser section. */
  highlight?: boolean;
}

export const FAQ_ITEMS: FaqItem[] = [
  {
    category: "Getting Started",
    highlight: true,
    question: `Is ${SITE.name} really free?`,
    answer:
      "Yes - every feature, including logos, colors, and high-resolution downloads. There are no paid plans and no watermark. The site is supported by the ads shown on its pages.",
  },
  {
    category: "Getting Started",
    highlight: true,
    question: "Will my QR code ever stop working?",
    answer:
      "No. Your content is encoded directly into the pattern - the code doesn't route through our servers, so there is nothing that can expire or be switched off. As long as the destination (your website, for example) is online, the code works.",
  },
  {
    category: "Getting Started",
    question: "Do I need an account?",
    answer: "No. There are no accounts at all - open the generator, make your code, and download it.",
  },
  {
    category: "Getting Started",
    question: "Is there a limit on how many QR codes I can create?",
    answer: "No. Make as many as you like, for personal or commercial use.",
  },
  {
    category: "Getting Started",
    question: "Can I change where a QR code points after printing it?",
    answer:
      "Not the code itself - its content is permanent, which is exactly why it never expires. If you expect the destination to change, point the code at a page you control (like your own website) and update that page instead.",
  },
  {
    category: "QR Code Types",
    question: "What QR code types are supported?",
    answer:
      "Website URL, plain text, Wi-Fi, contact (vCard), email, phone, SMS, WhatsApp, and location. Each type has its own guide with field details and troubleshooting.",
  },
  {
    category: "QR Code Types",
    question: "Which type should I use for a restaurant menu or event?",
    answer:
      "A Website URL code pointing at the menu or event page is usually simplest. Use a page you can update, so the printed code stays useful even if details change.",
  },
  {
    category: "Design & Printing",
    highlight: true,
    question: "Will adding a logo make my QR code harder to scan?",
    answer:
      "Logos are sized within safe limits, and error correction is raised automatically while a logo is present, so the code can still be read even with part of it covered.",
  },
  {
    category: "Design & Printing",
    question: "What formats and sizes can I download?",
    answer:
      "PNG at 512, 1024, or 2048 pixels, or SVG. SVG is vector, so it's the best choice for print - it scales to any size without getting blurry.",
  },
  {
    category: "Design & Printing",
    question: "What size should I print my QR code?",
    answer:
      "At least about 2 cm (0.8 in) per side for simple content like a short URL, and larger for denser content like a vCard. A good rule: the scanning distance divided by 10. Always test-scan the printed size before a full print run.",
  },
  {
    category: "Design & Printing",
    highlight: true,
    question: "Why won't my QR code scan?",
    answer:
      "The usual causes are low contrast, light modules on a dark background, a cropped margin (quiet zone), printing too small for the amount of data, or a damaged surface. The generator warns you about risky color choices as you design.",
  },
  {
    category: "Privacy & Security",
    question: "Do you store what's inside my QR code?",
    answer:
      "No. QR codes are generated entirely in your browser. What you type - including Wi-Fi passwords - is never sent to or stored on any server. Logos you upload stay on your device too.",
  },
  {
    category: "Privacy & Security",
    question: "Do you track people who scan my code?",
    answer:
      "No. Scans go straight from the phone to your content - we're never in the middle, so we never see them.",
  },
  {
    category: "Privacy & Security",
    question: "Is scanning a QR code safe?",
    answer:
      "Scanning itself is safe - it just reads the encoded data. The risk is the same as clicking any link: only trust codes from sources you recognize, and check the preview your phone shows before opening it.",
  },
];

export function getFaqsByCategory(category: FaqCategory): FaqItem[] {
  return FAQ_ITEMS.filter((item) => item.category === category);
}

export const HIGHLIGHTED_FAQS: FaqItem[] = FAQ_ITEMS.filter((item) => item.highlight);
