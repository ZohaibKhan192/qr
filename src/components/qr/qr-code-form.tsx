"use client";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { QR_TYPES } from "@/constants/qr-types";
import type { QRType } from "@/types/qr";
import type { QRFormState } from "@/lib/qr/form-state";

interface QRCodeFormProps {
  type: QRType | null;
  state: QRFormState;
  onChange: (next: QRFormState) => void;
}

function Field({
  id,
  label,
  children,
}: {
  id: string;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>
      {children}
    </div>
  );
}

export function QRCodeForm({ type, state, onChange }: QRCodeFormProps) {
  if (!type) {
    return (
      <Card>
        <CardContent className="py-10 text-center text-sm text-muted-foreground">
          Choose a QR code type above to get started.
        </CardContent>
      </Card>
    );
  }

  const definition = QR_TYPES.find((qrType) => qrType.value === type);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">{definition?.label}</CardTitle>
        <CardDescription>{definition?.description}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {type === "url" && (
          <Field id="qr-url" label="Website URL">
            <Input
              id="qr-url"
              type="url"
              inputMode="url"
              placeholder="https://example.com"
              value={state.url}
              onChange={(event) => onChange({ ...state, url: event.target.value })}
            />
          </Field>
        )}

        {type === "text" && (
          <Field id="qr-text" label="Text">
            <Textarea
              id="qr-text"
              rows={5}
              placeholder="Whatever you'd like the code to say"
              value={state.text}
              onChange={(event) => onChange({ ...state, text: event.target.value })}
            />
          </Field>
        )}

        {type === "wifi" && (
          <>
            <Field id="qr-wifi-ssid" label="Network name (SSID)">
              <Input
                id="qr-wifi-ssid"
                value={state.wifi.ssid}
                maxLength={32}
                onChange={(event) =>
                  onChange({ ...state, wifi: { ...state.wifi, ssid: event.target.value } })
                }
              />
            </Field>
            <Field id="qr-wifi-security" label="Security">
              <Select
                value={state.wifi.security}
                onValueChange={(value) =>
                  onChange({
                    ...state,
                    wifi: { ...state.wifi, security: value as typeof state.wifi.security },
                  })
                }
              >
                <SelectTrigger id="qr-wifi-security" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="WPA">WPA/WPA2</SelectItem>
                  <SelectItem value="WEP">WEP</SelectItem>
                  <SelectItem value="none">No password</SelectItem>
                </SelectContent>
              </Select>
            </Field>
            {state.wifi.security !== "none" && (
              <Field id="qr-wifi-password" label="Password">
                <Input
                  id="qr-wifi-password"
                  type="text"
                  value={state.wifi.password}
                  onChange={(event) =>
                    onChange({ ...state, wifi: { ...state.wifi, password: event.target.value } })
                  }
                />
              </Field>
            )}
            <div className="flex items-center justify-between">
              <Label htmlFor="qr-wifi-hidden">Hidden network</Label>
              <Switch
                id="qr-wifi-hidden"
                checked={state.wifi.hidden}
                onCheckedChange={(checked) =>
                  onChange({ ...state, wifi: { ...state.wifi, hidden: checked } })
                }
              />
            </div>
          </>
        )}

        {type === "vcard" && (
          <>
            <div className="grid grid-cols-2 gap-3">
              <Field id="qr-vcard-first" label="First name">
                <Input
                  id="qr-vcard-first"
                  value={state.vcard.firstName}
                  onChange={(event) =>
                    onChange({ ...state, vcard: { ...state.vcard, firstName: event.target.value } })
                  }
                />
              </Field>
              <Field id="qr-vcard-last" label="Last name">
                <Input
                  id="qr-vcard-last"
                  value={state.vcard.lastName}
                  onChange={(event) =>
                    onChange({ ...state, vcard: { ...state.vcard, lastName: event.target.value } })
                  }
                />
              </Field>
            </div>
            <Field id="qr-vcard-org" label="Organization">
              <Input
                id="qr-vcard-org"
                value={state.vcard.organization}
                onChange={(event) =>
                  onChange({ ...state, vcard: { ...state.vcard, organization: event.target.value } })
                }
              />
            </Field>
            <Field id="qr-vcard-phone" label="Phone">
              <Input
                id="qr-vcard-phone"
                type="tel"
                value={state.vcard.phone}
                onChange={(event) =>
                  onChange({ ...state, vcard: { ...state.vcard, phone: event.target.value } })
                }
              />
            </Field>
            <Field id="qr-vcard-email" label="Email">
              <Input
                id="qr-vcard-email"
                type="email"
                value={state.vcard.email}
                onChange={(event) =>
                  onChange({ ...state, vcard: { ...state.vcard, email: event.target.value } })
                }
              />
            </Field>
            <Field id="qr-vcard-website" label="Website">
              <Input
                id="qr-vcard-website"
                type="url"
                value={state.vcard.website}
                onChange={(event) =>
                  onChange({ ...state, vcard: { ...state.vcard, website: event.target.value } })
                }
              />
            </Field>
          </>
        )}

        {type === "email" && (
          <>
            <Field id="qr-email-address" label="Email address">
              <Input
                id="qr-email-address"
                type="email"
                value={state.email.address}
                onChange={(event) =>
                  onChange({ ...state, email: { ...state.email, address: event.target.value } })
                }
              />
            </Field>
            <Field id="qr-email-subject" label="Subject (optional)">
              <Input
                id="qr-email-subject"
                value={state.email.subject}
                onChange={(event) =>
                  onChange({ ...state, email: { ...state.email, subject: event.target.value } })
                }
              />
            </Field>
            <Field id="qr-email-body" label="Body (optional)">
              <Textarea
                id="qr-email-body"
                rows={4}
                value={state.email.body}
                onChange={(event) =>
                  onChange({ ...state, email: { ...state.email, body: event.target.value } })
                }
              />
            </Field>
          </>
        )}

        {type === "phone" && (
          <Field id="qr-phone" label="Phone number">
            <Input
              id="qr-phone"
              type="tel"
              placeholder="+1 555 123 4567"
              value={state.phone}
              onChange={(event) => onChange({ ...state, phone: event.target.value })}
            />
          </Field>
        )}

        {type === "sms" && (
          <>
            <Field id="qr-sms-phone" label="Phone number">
              <Input
                id="qr-sms-phone"
                type="tel"
                placeholder="+1 555 123 4567"
                value={state.sms.phone}
                onChange={(event) =>
                  onChange({ ...state, sms: { ...state.sms, phone: event.target.value } })
                }
              />
            </Field>
            <Field id="qr-sms-message" label="Message (optional)">
              <Textarea
                id="qr-sms-message"
                rows={3}
                value={state.sms.message}
                onChange={(event) =>
                  onChange({ ...state, sms: { ...state.sms, message: event.target.value } })
                }
              />
            </Field>
          </>
        )}

        {type === "whatsapp" && (
          <>
            <Field id="qr-whatsapp-phone" label="WhatsApp number (with country code)">
              <Input
                id="qr-whatsapp-phone"
                type="tel"
                placeholder="+1 555 123 4567"
                value={state.whatsapp.phone}
                onChange={(event) =>
                  onChange({
                    ...state,
                    whatsapp: { ...state.whatsapp, phone: event.target.value },
                  })
                }
              />
            </Field>
            <Field id="qr-whatsapp-message" label="Message (optional)">
              <Textarea
                id="qr-whatsapp-message"
                rows={3}
                value={state.whatsapp.message}
                onChange={(event) =>
                  onChange({
                    ...state,
                    whatsapp: { ...state.whatsapp, message: event.target.value },
                  })
                }
              />
            </Field>
          </>
        )}

        {type === "location" && (
          <div className="grid grid-cols-2 gap-3">
            <Field id="qr-location-lat" label="Latitude">
              <Input
                id="qr-location-lat"
                type="number"
                step="any"
                min={-90}
                max={90}
                placeholder="40.7128"
                value={state.location.latitude}
                onChange={(event) =>
                  onChange({
                    ...state,
                    location: { ...state.location, latitude: event.target.value },
                  })
                }
              />
            </Field>
            <Field id="qr-location-lng" label="Longitude">
              <Input
                id="qr-location-lng"
                type="number"
                step="any"
                min={-180}
                max={180}
                placeholder="-74.0060"
                value={state.location.longitude}
                onChange={(event) =>
                  onChange({
                    ...state,
                    location: { ...state.location, longitude: event.target.value },
                  })
                }
              />
            </Field>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
