export const FAQ_CATEGORIES = [
  "Getting Started",
  "Static vs. Dynamic",
  "QR Code Types",
  "Technical",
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
    question: "Is static QR generation really free?",
    answer:
      "Yes. Static QR codes, including ones with your own logo, are free and unlimited, with no watermark and no account required.",
  },
  {
    category: "Getting Started",
    question: "Do I need an account to download a QR code?",
    answer:
      "No. You can create and download static QR codes anonymously. An account is only needed for dynamic QR codes and saving codes to a dashboard.",
  },
  {
    category: "Getting Started",
    question: "Is there a limit on how many QR codes I can create?",
    answer:
      "Static QR codes are unlimited. Dynamic QR codes are limited to 10 active codes on the free plan - disabling or deleting one frees up a slot.",
  },
  {
    category: "Static vs. Dynamic",
    highlight: true,
    question: "What's the difference between static and dynamic QR codes?",
    answer:
      "A static QR code's content is baked in permanently - reprint it to change anything. A dynamic QR code points to a short link you control, so you can change the destination and see scan activity without reprinting.",
  },
  {
    category: "Static vs. Dynamic",
    question: "If I delete a dynamic QR code, does the old link still work?",
    answer:
      "No. Deleting a dynamic QR code disables its short link immediately - anyone scanning a printed copy afterward will hit a dead link. Disable it instead of deleting if you might want to reuse it later.",
  },
  {
    category: "Static vs. Dynamic",
    question: "Can I turn a static QR code into a dynamic one later?",
    answer:
      "Not automatically - the QR image itself is different (a static code encodes your content directly; a dynamic code encodes a short link). You'd create a new dynamic QR code and reprint it.",
  },
  {
    category: "QR Code Types",
    question: "What QR code types are supported?",
    answer:
      "Website URL, plain text, Wi-Fi, contact (vCard), email, phone, SMS, WhatsApp, and location. See the guide for each type for field details and troubleshooting.",
  },
  {
    category: "QR Code Types",
    highlight: true,
    question: "Will adding a logo make my QR code harder to scan?",
    answer:
      "We size and place logos to preserve scan reliability, and the generator will warn you if a customization choice risks readability.",
  },
  {
    category: "QR Code Types",
    question: "Which QR code type should I use for a restaurant menu or event?",
    answer:
      "A Website URL QR code pointing at the menu or event page is usually simplest. Use dynamic if the page might move or you want to know how many people scanned it.",
  },
  {
    category: "Technical",
    question: "What formats can I download a QR code in?",
    answer: "PNG and SVG. SVG is best for print since it scales to any size without losing quality.",
  },
  {
    category: "Technical",
    question: "What size should I print my QR code?",
    answer:
      "A minimum of about 1 inch (2.5 cm) per side for simple content like a URL, and larger for denser content like a vCard or Wi-Fi code with a long password. Always test-scan the printed size before a full print run.",
  },
  {
    category: "Technical",
    highlight: true,
    question: "Why won't my QR code scan?",
    answer:
      "The most common causes are low contrast between the code and its background, a cropped quiet-zone margin, printing too small for the amount of data encoded, or a scratched/damaged surface. Each QR type's guide has type-specific troubleshooting.",
  },
  {
    category: "Privacy & Security",
    question: "Is scanning a QR code safe?",
    answer:
      "Scanning itself is safe - it just reads the encoded data. The risk is the same as clicking any link or opening any file: only trust QR codes from sources you recognize, and check the preview URL your phone shows before opening it.",
  },
  {
    category: "Privacy & Security",
    question: "Do you store what's inside my static QR code?",
    answer:
      "No. Static QR code generation happens entirely in your browser - the content never touches our backend or gets stored anywhere.",
  },
  {
    category: "Privacy & Security",
    question: "What scan data do dynamic QR codes track?",
    answer:
      "Scan counts, timestamps, and device/browser/OS breakdowns. We deliberately don't track cross-day visitor identity - the privacy fingerprint used for \"unique scans\" rotates daily.",
  },
];

export function getFaqsByCategory(category: FaqCategory): FaqItem[] {
  return FAQ_ITEMS.filter((item) => item.category === category);
}

export const HIGHLIGHTED_FAQS: FaqItem[] = FAQ_ITEMS.filter((item) => item.highlight);
