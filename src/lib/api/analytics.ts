import { apiFetch } from "./client";
import type { AccountAnalytics, AnalyticsRange, ApiEnvelope } from "@/types/api";

/** `range` omitted defaults to the backend's own default (trailing 30 days, UTC). */
export async function getAccountAnalytics(
  accessToken: string,
  range?: AnalyticsRange,
  signal?: AbortSignal,
): Promise<AccountAnalytics> {
  const params = new URLSearchParams();
  if (range) {
    params.set("from", range.from);
    params.set("to", range.to);
  }
  const query = params.size > 0 ? `?${params.toString()}` : "";
  const { data } = await apiFetch<ApiEnvelope<AccountAnalytics>>(`/v1/analytics/account${query}`, {
    accessToken,
    signal,
  });
  return data;
}
