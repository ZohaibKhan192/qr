import type { QRType } from "@/types/qr";

export interface TroubleshootingEntry {
  question: string;
  answer: string;
}

export interface QrGuide {
  type: QRType;
  tagline: string;
  whatItIs: string;
  fields: string[];
  steps: string[];
  bestPractices: string[];
  troubleshooting: TroubleshootingEntry[];
}

export const QR_GUIDES: Record<QRType, QrGuide> = {
  url: {
    type: "url",
    tagline: "Send people to any web page.",
    whatItIs:
      "Encodes a web address. Scanning opens the link directly in the phone's browser - no app required.",
    fields: ["Destination URL"],
    steps: [
      'Choose "Website URL" as the type.',
      "Enter the full URL, including https://.",
      "Customize colors, logo, and error correction if you want.",
      "Download as PNG or SVG - free, no account.",
    ],
    bestPractices: [
      "Use the full URL with https:// - don't rely on a bare domain.",
      "If the destination might change (a promo page, a seasonal campaign), point the code at a stable page you control and update that page instead - the QR content itself is permanent.",
      "Test the link in a browser before printing anything physical.",
    ],
    troubleshooting: [
      {
        question: "The code won't scan at all",
        answer:
          "Check contrast - dark modules on a light background scan best - and make sure the quiet-zone margin around the code wasn't cropped when it was placed into a design.",
      },
      {
        question: "It scans, but the link is dead",
        answer:
          "The link is baked into the code, so either restore the page at that address or generate and reprint a new code. Pointing codes at a page you own (and can redirect) avoids this.",
      },
    ],
  },
  text: {
    type: "text",
    tagline: "Show a short message, no app or link involved.",
    whatItIs:
      "Encodes plain text that's displayed directly on the scanning device - no link, no app, just the message.",
    fields: ["Message body"],
    steps: [
      'Choose "Plain Text."',
      "Type the message.",
      "Customize appearance if you want.",
      "Download.",
    ],
    bestPractices: [
      "Keep it short - longer text increases QR density, which lowers scan reliability at small print sizes.",
      "Good for instructions, short notices, or a reference number.",
    ],
    troubleshooting: [
      {
        question: "The scanner shows garbled or incomplete text",
        answer:
          "A long message can push the code to a higher module count than your print size can resolve. Shorten the text or print the code larger.",
      },
    ],
  },
  wifi: {
    type: "wifi",
    tagline: "Let guests join your network instantly.",
    whatItIs:
      "Encodes a network name, password, and security type. Scanning shows a native \"Join network\" prompt - no typing required.",
    fields: ["Network name (SSID)", "Password", "Security type (WPA/WPA2, WEP, or Open)", "Hidden network"],
    steps: [
      'Choose "Wi-Fi."',
      "Enter the SSID and password exactly as configured on the router - it's case-sensitive.",
      "Select the correct security type.",
      "Download and display the code near the network's coverage area.",
    ],
    bestPractices: [
      "Put this on a guest network, not your main one - the QR code is exactly as sensitive as the password itself.",
      "Changing the password means the code must be regenerated and reprinted, since the password is stored inside the code itself.",
      "Double check the security type; a mismatch causes an instant \"cannot connect.\"",
    ],
    troubleshooting: [
      {
        question: "The join prompt appears but never connects",
        answer: "Usually a wrong password or wrong security type - verify both directly on the router.",
      },
      {
        question: "No prompt appears when scanning",
        answer:
          "Most modern iOS (11+) and Android (10+) versions handle Wi-Fi QR codes natively through the camera. Older OS versions may need a third-party scanner app.",
      },
    ],
  },
  vcard: {
    type: "vcard",
    tagline: "Share a digital business card.",
    whatItIs:
      "Encodes a contact card. Scanning offers to save the contact directly to the phone's address book - no manual entry.",
    fields: ["Name", "Title", "Company", "Phone", "Email", "Address", "Website", "Social links", "Note"],
    steps: [
      'Choose "Contact (vCard)."',
      "Fill in the fields that apply - only name is required.",
      "Add a logo or customize the design if you want.",
      "Download and place it on a physical card, email signature, or badge.",
    ],
    bestPractices: [
      "Fewer, accurate fields beat a fully padded card - every extra field adds density without adding value if it's rarely used.",
      "Keep a minimum print size of about 1 inch (2.5 cm) so the higher data density still scans reliably.",
      "Maintain strong contrast between the code and its background.",
    ],
    troubleshooting: [
      {
        question: "It scans but doesn't offer to save a contact",
        answer:
          "Some third-party scanner apps treat vCard data as plain text instead of a contact card. Recommend the phone's native camera app instead.",
      },
      {
        question: "Some fields are missing after import",
        answer:
          "A few contact apps drop uncommon vCard fields. Stick to standard fields - name, company, phone, email, website - for maximum compatibility.",
      },
    ],
  },
  email: {
    type: "email",
    tagline: "Open a pre-filled email draft.",
    whatItIs:
      "Encodes an email draft. Scanning opens the phone's mail app with the recipient, subject, and body already filled in.",
    fields: ["Recipient address", "Subject (optional)", "Body (optional)"],
    steps: [
      'Choose "Email."',
      "Enter the recipient address, and add a subject or body to save the scanner from typing.",
      "Download.",
    ],
    bestPractices: [
      "A pre-filled subject line makes replies easier to route (e.g. \"RSVP\" or \"Support Request\").",
      "Don't rely on this for anything urgent - it opens a draft, it doesn't send automatically.",
    ],
    troubleshooting: [
      {
        question: "It opens the wrong mail app, or none at all",
        answer: "The phone has no default mail app configured - that's a device setting, not a code problem.",
      },
    ],
  },
  phone: {
    type: "phone",
    tagline: "Start a phone call with one scan.",
    whatItIs: "Encodes a phone number. Scanning offers to start a call immediately.",
    fields: ["Phone number (with country code)"],
    steps: ['Choose "Phone."', "Enter the number in international format, e.g. +1...", "Download."],
    bestPractices: [
      "Always include the country code - a code scanned by someone on a different carrier region can otherwise dial incorrectly.",
    ],
    troubleshooting: [
      {
        question: "The number dials but is unreachable",
        answer: "Usually a formatting issue - recheck the country code and remove spaces or dashes.",
      },
    ],
  },
  sms: {
    type: "sms",
    tagline: "Open a pre-filled text message.",
    whatItIs:
      "Encodes a text message draft. Scanning opens the messaging app with the recipient and body ready to send.",
    fields: ["Phone number", "Message body (optional)"],
    steps: ['Choose "SMS."', "Enter the destination number and, optionally, a pre-filled message.", "Download."],
    bestPractices: [
      "Good for a fixed keyword flow (\"Text JOIN to subscribe\") where the body should stay consistent.",
      "The recipient still has to tap send - it isn't sent automatically on scan.",
    ],
    troubleshooting: [
      {
        question: "The messaging app opens with no pre-filled text",
        answer:
          "Some Android messaging apps ignore the body parameter in SMS links. That's an OS/app limitation, not something fixable from the code.",
      },
    ],
  },
  whatsapp: {
    type: "whatsapp",
    tagline: "Start a WhatsApp chat instantly.",
    whatItIs:
      "Encodes a WhatsApp deep link. Scanning opens a chat with a specific number, optionally with a pre-filled message.",
    fields: ["Phone number (international format)", "Message (optional)"],
    steps: ['Choose "WhatsApp."', "Enter the number and an optional message.", "Download."],
    bestPractices: [
      "Requires WhatsApp installed on the scanning device - mention this near the code if your audience may not have it.",
      "Use international format with no leading + or 0 after the country code, matching WhatsApp's link requirements exactly.",
    ],
    troubleshooting: [
      {
        question: "\"Phone number shared via url is invalid\"",
        answer: "The number format is wrong - remove the +, spaces, and any leading 0 after the country code.",
      },
      {
        question: "Nothing happens when scanning",
        answer: "WhatsApp isn't installed on the device - the link has no fallback.",
      },
    ],
  },
  location: {
    type: "location",
    tagline: "Point to a place on the map.",
    whatItIs:
      "Encodes GPS coordinates or an address. Scanning opens the phone's default maps app with the location ready to navigate to.",
    fields: ["Latitude/longitude or address", "Place label (optional)"],
    steps: [
      'Choose "Location."',
      "Enter coordinates or an address.",
      "Download and place it near the physical location - venue signage, event flyers, delivery instructions.",
    ],
    bestPractices: [
      "Coordinates are more reliable across map apps than a free-text address, which can be ambiguous or mis-geocoded.",
      "Good for venues, event check-ins, or delivery drop points.",
    ],
    troubleshooting: [
      {
        question: "Maps opens to the wrong place",
        answer:
          "The address was ambiguous and matched a similarly named location elsewhere. Switch to explicit coordinates.",
      },
    ],
  },
};

export const QR_GUIDE_LIST: QrGuide[] = Object.values(QR_GUIDES);
