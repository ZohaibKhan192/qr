import type { LucideIcon } from "lucide-react";
import {
  Link2,
  Type,
  Wifi,
  Contact,
  Mail,
  Phone,
  MessageSquare,
  MessageCircle,
  MapPin,
} from "lucide-react";
import type { QRType } from "@/types/qr";

export interface QRTypeDefinition {
  value: QRType;
  label: string;
  description: string;
  icon: LucideIcon;
}

export const QR_TYPES: readonly QRTypeDefinition[] = [
  { value: "url", label: "Website URL", description: "Send people to any link.", icon: Link2 },
  { value: "text", label: "Plain Text", description: "Display a short message.", icon: Type },
  { value: "wifi", label: "Wi-Fi", description: "Let guests join your network instantly.", icon: Wifi },
  { value: "vcard", label: "Contact (vCard)", description: "Share a digital business card.", icon: Contact },
  { value: "email", label: "Email", description: "Open a pre-filled email draft.", icon: Mail },
  { value: "phone", label: "Phone", description: "Start a phone call.", icon: Phone },
  { value: "sms", label: "SMS", description: "Open a pre-filled text message.", icon: MessageSquare },
  { value: "whatsapp", label: "WhatsApp", description: "Start a WhatsApp chat.", icon: MessageCircle },
  { value: "location", label: "Location", description: "Point to a place on the map.", icon: MapPin },
] as const;
