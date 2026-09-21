import { apiFetch } from "./client";
import type { ApiEnvelope, UsageSummary } from "@/types/api";

export async function getUsage(accessToken: string): Promise<UsageSummary> {
  const { data } = await apiFetch<ApiEnvelope<UsageSummary>>("/v1/usage", { accessToken });
  return data;
}
