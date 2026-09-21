"use server";

import { requireSession } from "@/lib/auth/dal";
import { getQrAnalytics } from "@/lib/api/qr-codes";
import { ApiError } from "@/lib/api/errors";
import type { AnalyticsRange, QrCodeAnalytics } from "@/types/api";

export type AnalyticsActionResult = { ok: true; data: QrCodeAnalytics } | { ok: false; message: string };

/**
 * Called directly from `QrAnalyticsDashboard` (a Client Component) when the
 * date range changes, rather than the page reloading. Keeping this a
 * Server Action (not a browser-direct backend call) means the access token
 * never has to reach client code — `requireSession()` reads it server-side,
 * matching how every other read in this app works (customization/asset
 * uploads are the one deliberate exception, and only because they need to
 * reach R2 directly).
 */
export async function fetchQrCodeAnalytics(qrCodeId: string, range: AnalyticsRange): Promise<AnalyticsActionResult> {
  const session = await requireSession();

  try {
    const data = await getQrAnalytics(session.accessToken, qrCodeId, range);
    return { ok: true, data };
  } catch (error) {
    const message = error instanceof ApiError ? error.userMessage : "Couldn't load analytics right now.";
    return { ok: false, message };
  }
}
