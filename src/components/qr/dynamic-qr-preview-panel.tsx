"use client";

import { useState, type ReactNode } from "react";
import { toast } from "sonner";
import { QRPreview } from "./qr-preview";
import { CustomizationPanel } from "./customization-panel";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/browser";
import { uploadLogoAsset } from "@/lib/api/assets";
import { updateQrCustomization } from "@/lib/api/qr-codes";
import { ApiError } from "@/lib/api/errors";
import { fromApiCustomization, toApiCustomizationPatch } from "@/lib/qr/customization";
import type { QRCustomization } from "@/lib/qr/customization";
import type { QrCode } from "@/types/api";

const LOGO_UPLOAD_HINT = "PNG, JPEG, or WebP, up to 5 MB. Saved securely to your account.";

/**
 * Client Components can't use the `requireSession()` Server Action pattern
 * the rest of this app's writes go through (see dashboard/qr-codes/actions.ts)
 * — uploading a logo means the *browser* PUTting bytes directly to R2 (see
 * docs/backend/06_BACKEND_ARCHITECTURE.md's upload flow), which a Server
 * Action can't mediate. `@supabase/ssr`'s browser client reads the same
 * cookie-backed session the server already verified, refreshing it as
 * needed — the backend independently re-verifies this token on every call
 * regardless of where it came from.
 */
async function getAccessToken(): Promise<string> {
  const supabase = createClient();
  const { data } = await supabase.auth.getSession();
  const token = data.session?.access_token;
  if (!token) {
    throw new Error("Your session has expired. Please sign in again.");
  }
  return token;
}

/**
 * Persistent dynamic-QR customization (Sprint 5): loads the QR's saved
 * appearance, lets the user edit it with the same preview/customization UI
 * static QR uses, and explicitly saves it back — including uploading a new
 * logo through the presign → direct-to-R2-PUT → complete flow rather than
 * keeping it as a browser-only object URL (see docs/backend/
 * 09_SECURITY_PRIVACY_ABUSE.md's "R2 Upload Security" and Sprint 5's scope
 * notes on why a signed URL is never treated as the logo's permanent home).
 *
 * Sprint 6 adds explicit unsaved-changes tracking (section 66/67 of the
 * brief): `savedCustomization` is the last server-confirmed snapshot,
 * `isDirty` is a plain inequality against it, and "Discard" resets the live
 * editor back to that snapshot rather than leaving the user stuck with a
 * half-edited, unsaved appearance and no way back.
 */
export function DynamicQrCustomizer({
  qrCode,
  editDestinationSlot,
}: {
  qrCode: QrCode;
  /** The "Edit destination" card, rendered by the page and slotted into the same left column as customization. */
  editDestinationSlot?: ReactNode;
}) {
  const initial = fromApiCustomization(qrCode.customization);
  const [customization, setCustomization] = useState<QRCustomization>(initial);
  const [savedCustomization, setSavedCustomization] = useState<QRCustomization>(initial);
  const [persistedLogoAssetId, setPersistedLogoAssetId] = useState(qrCode.customization?.logoAssetId ?? null);
  const [pendingLogoAssetId, setPendingLogoAssetId] = useState<string | null>(null);
  const [isUploadingLogo, setIsUploadingLogo] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const isDirty =
    pendingLogoAssetId !== null || JSON.stringify(customization) !== JSON.stringify(savedCustomization);

  function handleCustomizationChange(next: QRCustomization) {
    setCustomization(next);
  }

  function handleDiscard() {
    if (customization.logo && customization.logo.objectUrl !== savedCustomization.logo?.objectUrl) {
      URL.revokeObjectURL(customization.logo.objectUrl);
    }
    setCustomization(savedCustomization);
    setPendingLogoAssetId(null);
  }

  async function handleLogoFileSelected(file: File) {
    setIsUploadingLogo(true);
    try {
      const token = await getAccessToken();
      const asset = await uploadLogoAsset(token, file);
      setPendingLogoAssetId(asset.id);
    } catch (error) {
      const message =
        error instanceof ApiError ? error.userMessage : "Couldn't upload that logo. Please try again.";
      toast.error(message);
      // The optimistic local preview (set by CustomizationPanel before this
      // ran) never actually persisted — revert it and release its object URL.
      setCustomization((current) => {
        if (current.logo) URL.revokeObjectURL(current.logo.objectUrl);
        return { ...current, logo: null };
      });
      setPendingLogoAssetId(null);
    } finally {
      setIsUploadingLogo(false);
    }
  }

  async function handleSave() {
    setIsSaving(true);
    try {
      const token = await getAccessToken();
      // A brand-new upload wins; otherwise, clear the logo only if the user
      // removed a previously-*saved* one; anything else leaves it untouched
      // (`undefined` — see toApiCustomizationPatch's docs).
      const logoAssetId =
        pendingLogoAssetId ?? (customization.logo === null && persistedLogoAssetId ? null : undefined);
      const patch = toApiCustomizationPatch(customization, logoAssetId);

      const saved = await updateQrCustomization(token, qrCode.id, patch);
      const nextCustomization = fromApiCustomization(saved);

      setCustomization(nextCustomization);
      setSavedCustomization(nextCustomization);
      setPersistedLogoAssetId(saved.logoAssetId);
      setPendingLogoAssetId(null);
      toast.success("Appearance saved.");
    } catch (error) {
      const message = error instanceof ApiError ? error.userMessage : "Couldn't save your changes.";
      toast.error(message);
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1.05fr_0.95fr] lg:items-start">
      <div className="space-y-6">
        {editDestinationSlot}
        <CustomizationPanel
          value={customization}
          onChange={handleCustomizationChange}
          onLogoFileSelected={(file) => void handleLogoFileSelected(file)}
          logoUploadHint={LOGO_UPLOAD_HINT}
          isUploading={isUploadingLogo}
        />
        <div className="flex flex-wrap items-center gap-3">
          <Button type="button" onClick={() => void handleSave()} disabled={isSaving || isUploadingLogo || !isDirty}>
            {isSaving ? "Saving…" : "Save appearance"}
          </Button>
          {isDirty && !isSaving && (
            <>
              <span className="text-sm text-muted-foreground">Unsaved changes</span>
              <Button type="button" variant="ghost" size="sm" onClick={handleDiscard}>
                Discard
              </Button>
            </>
          )}
        </div>
      </div>
      <div className="lg:sticky lg:top-20">
        <QRPreview
          payload={qrCode.redirectUrl}
          customization={customization}
          type="url"
          footerNote="Saved to your account - reopen this QR any time to see the same look."
        />
      </div>
    </div>
  );
}
