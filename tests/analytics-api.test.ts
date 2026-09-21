import { afterEach, describe, expect, it, vi } from "vitest";
import { getAccountAnalytics } from "@/lib/api/analytics";

function jsonResponse(body: unknown, init: { status?: number } = {}) {
  return new Response(JSON.stringify(body), {
    status: init.status ?? 200,
    headers: { "content-type": "application/json" },
  });
}

const SAMPLE_ANALYTICS = {
  range: { from: "2026-08-22", to: "2026-09-20" },
  summary: {
    totalScans: 128,
    rangeScans: 64,
    rangeUniqueScans: 40,
    activeDynamicQrCount: 3,
    totalDynamicQrCount: 5,
    previousPeriod: { scans: 32, uniqueScans: 20, scansChangePct: 100, uniqueScansChangePct: 100 },
  },
  timeseries: [{ date: "2026-09-20", scans: 4, uniqueScans: 3 }],
  devices: [{ type: "mobile", count: 40 }],
  browsers: [{ name: "Chrome", count: 40 }],
  operatingSystems: [{ name: "Android", count: 40 }],
};

describe("lib/api/analytics", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("getAccountAnalytics requests /v1/analytics/account with the access token and returns the unwrapped data", async () => {
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse({ data: SAMPLE_ANALYTICS }));
    vi.stubGlobal("fetch", fetchMock);

    const analytics = await getAccountAnalytics("token");

    const [url, options] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toContain("/v1/analytics/account");
    expect(url).not.toContain("from=");
    expect((options.headers as Record<string, string>).Authorization).toBe("Bearer token");
    expect(analytics).toEqual(SAMPLE_ANALYTICS);
  });

  it("getAccountAnalytics sends from/to query params when a range is given", async () => {
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse({ data: SAMPLE_ANALYTICS }));
    vi.stubGlobal("fetch", fetchMock);

    await getAccountAnalytics("token", { from: "2026-09-01", to: "2026-09-07" });

    const [url] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toContain("from=2026-09-01");
    expect(url).toContain("to=2026-09-07");
  });
});
