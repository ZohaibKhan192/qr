import { cache } from "react";
import { apiFetch } from "./client";
import type { ApiEnvelope, UserSummary } from "@/types/api";
import type { UpdateProfileInput } from "@/schemas/profile.schemas";

/**
 * Memoized per request (React `cache()`): a layout and a page both calling
 * this for the same access token during one navigation only hits the
 * backend once.
 */
export const getCurrentUser = cache(async (accessToken: string): Promise<UserSummary> => {
  const { data } = await apiFetch<ApiEnvelope<UserSummary>>("/v1/me", { accessToken });
  return data;
});

export async function updateCurrentUser(
  accessToken: string,
  input: UpdateProfileInput,
): Promise<UserSummary> {
  const { data } = await apiFetch<ApiEnvelope<UserSummary>>("/v1/me", {
    method: "PATCH",
    accessToken,
    body: input,
  });
  return data;
}
