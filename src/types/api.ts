/** Mirrors the backend's `GET /v1/me` / `PATCH /v1/me` response shape. */
export interface UserSummary {
  id: string;
  email?: string;
  displayName: string | null;
  avatarUrl: string | null;
}

export interface ApiEnvelope<T> {
  data: T;
}

/**
 * Mirrors the backend's `qr-codes.types.ts` `QrCustomization` response
 * shape (Sprint 5). `logoUrl` is a short-lived signed R2 URL — never cache
 * it beyond the current page load; request a fresh one (`getAssetUrl`) if
 * it's needed again after it may have expired.
 */
export interface QrCustomization {
  foregroundColor: string;
  backgroundColor: string;
  dotsType: string;
  cornersSquareType: string;
  cornersDotType: string;
  margin: number;
  errorCorrectionLevel: string;
  logoAssetId: string | null;
  logoUrl: string | null;
  logoSizeRatio: number | null;
  hideBackgroundDots: boolean;
}

/** Mirrors the backend's `qr-codes.types.ts` `QrCode` response shape. */
export interface QrCode {
  id: string;
  name: string;
  type: string;
  mode: "static" | "dynamic";
  destinationUrl: string | null;
  shortCode: string | null;
  redirectUrl: string | null;
  status: "active" | "disabled";
  createdAt: string;
  updatedAt: string;
  /** Only present on `GET /v1/qr-codes/:id` — `null` means no customization has been saved yet. */
  customization?: QrCustomization | null;
}

export type AssetStatus = "pending" | "complete";

/** Mirrors the backend's `assets.types.ts` `Asset` response shape. */
export interface Asset {
  id: string;
  filename: string;
  mimeType: string;
  sizeBytes: number;
  width: number | null;
  height: number | null;
  status: AssetStatus;
  createdAt: string;
}

export interface PresignedUpload {
  asset: Asset;
  uploadUrl: string;
  expiresAt: string;
}

export interface QrCodePage {
  data: QrCode[];
  pagination: { nextCursor: string | null };
}

/** Mirrors the backend's `GET /v1/usage` response shape. */
export interface UsageSummary {
  plan: "free";
  limits: { dynamicQrCodes: number };
  usage: { dynamicQrCodes: number };
  /** Totals regardless of status — unlike `usage`, which only counts active QRs. */
  totals: { dynamicQrCodes: number; scans: number };
}

/** Inclusive, UTC, `YYYY-MM-DD`. */
export interface AnalyticsRange {
  from: string;
  to: string;
}

export interface AnalyticsTimeseriesPoint {
  date: string;
  scans: number;
  uniqueScans: number;
}

export interface DeviceBreakdownEntry {
  type: string;
  count: number;
}

export interface NamedBreakdownEntry {
  name: string;
  count: number;
}

export interface PeriodComparison {
  scans: number;
  uniqueScans: number;
  /** `null` when the previous period had 0 scans and the current period has more than 0 — there is no defined percentage for growth from zero. */
  scansChangePct: number | null;
  uniqueScansChangePct: number | null;
}

export interface AnalyticsSummary {
  /** Lifetime total, independent of the selected range. */
  totalScans: number;
  rangeScans: number;
  /** Distinct hashed-IP fingerprints within the selected range — see the "Unique scans" info text in the UI for why this isn't called "unique visitors". */
  rangeUniqueScans: number;
  previousPeriod: PeriodComparison;
}

/** Mirrors the backend's `GET /v1/analytics/:qrCodeId` response shape (Sprint 8). */
export interface QrCodeAnalytics {
  range: AnalyticsRange;
  summary: AnalyticsSummary;
  timeseries: AnalyticsTimeseriesPoint[];
  devices: DeviceBreakdownEntry[];
  browsers: NamedBreakdownEntry[];
  operatingSystems: NamedBreakdownEntry[];
}

/** Mirrors the backend's `GET /v1/analytics/account` response shape (Sprint 8). */
export interface AccountAnalytics {
  range: AnalyticsRange;
  summary: AnalyticsSummary & {
    activeDynamicQrCount: number;
    totalDynamicQrCount: number;
  };
  timeseries: AnalyticsTimeseriesPoint[];
  devices: DeviceBreakdownEntry[];
  browsers: NamedBreakdownEntry[];
  operatingSystems: NamedBreakdownEntry[];
}
