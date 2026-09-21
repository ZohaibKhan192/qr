"use server";

import { redirect } from "next/navigation";
import { refresh } from "next/cache";
import { requireSession } from "@/lib/auth/dal";
import { createDynamicQrCode as createDynamicQrCodeApi, deleteQrCode as deleteQrCodeApi, updateQrCode as updateQrCodeApi } from "@/lib/api/qr-codes";
import { createDynamicQrCodeSchema, updateQrCodeSchema } from "@/schemas/qr-code.schemas";
import { ApiError } from "@/lib/api/errors";

export interface QrCodeActionState {
  status: "idle" | "error" | "success";
  message?: string;
  fieldErrors?: Record<string, string[]>;
}

export async function createDynamicQrCode(
  _prevState: QrCodeActionState,
  formData: FormData,
): Promise<QrCodeActionState> {
  const validated = createDynamicQrCodeSchema.safeParse({
    name: formData.get("name"),
    destinationUrl: formData.get("destinationUrl"),
  });

  if (!validated.success) {
    return { status: "error", fieldErrors: validated.error.flatten().fieldErrors };
  }

  // Generated client-side once per form mount (see dynamic-qr-create-form.tsx)
  // and carried as a hidden field, so a double-submit or network retry of
  // this exact action reuses the same key instead of creating a duplicate.
  const idempotencyKey = formData.get("idempotencyKey");
  if (typeof idempotencyKey !== "string" || idempotencyKey.length === 0) {
    return { status: "error", message: "Couldn't create your QR code. Please try again." };
  }

  const session = await requireSession();

  let created;
  try {
    created = await createDynamicQrCodeApi(session.accessToken, validated.data, idempotencyKey);
  } catch (error) {
    const message = error instanceof ApiError ? error.userMessage : "Couldn't create your QR code.";
    return { status: "error", message };
  }

  redirect(`/dashboard/qr-codes/${created.id}`);
}

export async function updateDynamicQrCode(
  id: string,
  _prevState: QrCodeActionState,
  formData: FormData,
): Promise<QrCodeActionState> {
  const rawStatus = formData.get("status");

  const validated = updateQrCodeSchema.safeParse({
    name: formData.get("name") || undefined,
    destinationUrl: formData.get("destinationUrl") || undefined,
    status: rawStatus === "active" || rawStatus === "disabled" ? rawStatus : undefined,
  });

  if (!validated.success) {
    return { status: "error", fieldErrors: validated.error.flatten().fieldErrors };
  }

  const session = await requireSession();

  try {
    await updateQrCodeApi(session.accessToken, id, validated.data);
  } catch (error) {
    const message = error instanceof ApiError ? error.userMessage : "Couldn't save your changes.";
    return { status: "error", message };
  }

  refresh();
  return { status: "success", message: "Saved." };
}

// Both params below are required by useActionState's (state, payload)
// signature — delete needs neither, unlike create/update above.
/* eslint-disable @typescript-eslint/no-unused-vars */
export async function deleteDynamicQrCode(
  id: string,
  _prevState: QrCodeActionState,
  _formData: FormData,
): Promise<QrCodeActionState> {
  /* eslint-enable @typescript-eslint/no-unused-vars */
  const session = await requireSession();

  try {
    await deleteQrCodeApi(session.accessToken, id);
  } catch (error) {
    const message = error instanceof ApiError ? error.userMessage : "Couldn't delete this QR code.";
    return { status: "error", message };
  }

  redirect("/dashboard/qr-codes?deleted=1");
}
