import { apiFetch } from "./client";
import type { AnalyticsRange, ApiEnvelope, QrCode, QrCodeAnalytics, QrCodePage, QrCustomization } from "@/types/api";
import type { CreateDynamicQrCodeInput, UpdateQrCodeInput, UpdateQrCustomizationInput } from "@/schemas/qr-code.schemas";

export async function createDynamicQrCode(
  accessToken: string,
  input: CreateDynamicQrCodeInput,
  idempotencyKey: string,
): Promise<QrCode> {
  const { data } = await apiFetch<ApiEnvelope<QrCode>>("/v1/qr-codes", {
    method: "POST",
    accessToken,
    headers: { "Idempotency-Key": idempotencyKey },
    body: { name: input.name, type: "url", mode: "dynamic", destinationUrl: input.destinationUrl },
  });
  return data;
}

export async function listQrCodes(
  accessToken: string,
  options: { limit?: number; cursor?: string } = {},
): Promise<QrCodePage> {
  const params = new URLSearchParams();
  if (options.limit) params.set("limit", String(options.limit));
  if (options.cursor) params.set("cursor", options.cursor);
  const query = params.size > 0 ? `?${params.toString()}` : "";

  return apiFetch<QrCodePage>(`/v1/qr-codes${query}`, { accessToken });
}

export async function getQrCode(accessToken: string, id: string): Promise<QrCode> {
  const { data } = await apiFetch<ApiEnvelope<QrCode>>(`/v1/qr-codes/${id}`, { accessToken });
  return data;
}

export async function updateQrCode(
  accessToken: string,
  id: string,
  input: UpdateQrCodeInput,
): Promise<QrCode> {
  const { data } = await apiFetch<ApiEnvelope<QrCode>>(`/v1/qr-codes/${id}`, {
    method: "PATCH",
    accessToken,
    body: input,
  });
  return data;
}

export async function deleteQrCode(accessToken: string, id: string): Promise<void> {
  await apiFetch<undefined>(`/v1/qr-codes/${id}`, { method: "DELETE", accessToken });
}

/** `range` omitted defaults to the backend's own default (trailing 30 days, UTC). */
export async function getQrAnalytics(
  accessToken: string,
  id: string,
  range?: AnalyticsRange,
  signal?: AbortSignal,
): Promise<QrCodeAnalytics> {
  const params = new URLSearchParams();
  if (range) {
    params.set("from", range.from);
    params.set("to", range.to);
  }
  const query = params.size > 0 ? `?${params.toString()}` : "";
  const { data } = await apiFetch<ApiEnvelope<QrCodeAnalytics>>(`/v1/analytics/${id}${query}`, {
    accessToken,
    signal,
  });
  return data;
}

export async function updateQrCustomization(
  accessToken: string,
  id: string,
  input: UpdateQrCustomizationInput,
): Promise<QrCustomization> {
  const { data } = await apiFetch<ApiEnvelope<QrCustomization>>(`/v1/qr-codes/${id}/customization`, {
    method: "PATCH",
    accessToken,
    body: input,
  });
  return data;
}
