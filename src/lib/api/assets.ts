import { apiFetch } from "./client";
import type { ApiEnvelope, Asset, PresignedUpload } from "@/types/api";

export interface PresignAssetInput {
  filename: string;
  mimeType: string;
  sizeBytes: number;
}

export async function presignAsset(accessToken: string, input: PresignAssetInput): Promise<PresignedUpload> {
  const { data } = await apiFetch<ApiEnvelope<PresignedUpload>>("/v1/assets/presign", {
    method: "POST",
    accessToken,
    body: input,
  });
  return data;
}

/**
 * Uploads the file bytes directly to R2 using the presigned URL — never
 * through `apiFetch`/the backend (see docs/backend/06_BACKEND_ARCHITECTURE.md's
 * upload flow). A plain `fetch`, not `apiFetch`: this request goes to R2,
 * not the QRForge API, so it doesn't carry an `Authorization` header or
 * expect the `{ error: { code, message } }` envelope.
 */
export async function uploadToPresignedUrl(uploadUrl: string, file: File): Promise<void> {
  const response = await fetch(uploadUrl, {
    method: "PUT",
    headers: { "Content-Type": file.type },
    body: file,
  });
  if (!response.ok) {
    throw new Error("The upload to storage failed.");
  }
}

export async function completeAsset(accessToken: string, assetId: string): Promise<Asset> {
  const { data } = await apiFetch<ApiEnvelope<Asset>>(`/v1/assets/${assetId}/complete`, {
    method: "POST",
    accessToken,
  });
  return data;
}

export async function deleteAsset(accessToken: string, assetId: string): Promise<void> {
  await apiFetch<undefined>(`/v1/assets/${assetId}`, { method: "DELETE", accessToken });
}

/**
 * Full client-side upload flow for a QR logo: presign, direct-to-R2 PUT,
 * then confirm completion. Returns the completed asset (never a `pending`
 * one — `completeAsset` only resolves once the backend has verified the
 * real uploaded bytes).
 */
export async function uploadLogoAsset(accessToken: string, file: File): Promise<Asset> {
  const { asset, uploadUrl } = await presignAsset(accessToken, {
    filename: file.name,
    mimeType: file.type,
    sizeBytes: file.size,
  });
  await uploadToPresignedUrl(uploadUrl, file);
  return completeAsset(accessToken, asset.id);
}
