import { afterEach, describe, expect, it, vi } from "vitest";
import { getUsage } from "@/lib/api/usage";

function jsonResponse(body: unknown, init: { status?: number } = {}) {
  return new Response(JSON.stringify(body), {
    status: init.status ?? 200,
    headers: { "content-type": "application/json" },
  });
}

describe("lib/api/usage", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("getUsage requests /v1/usage with the access token and returns the unwrapped data", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      jsonResponse({
        data: {
          plan: "free",
          limits: { dynamicQrCodes: 10 },
          usage: { dynamicQrCodes: 3 },
          totals: { dynamicQrCodes: 4, scans: 128 },
        },
      }),
    );
    vi.stubGlobal("fetch", fetchMock);

    const usage = await getUsage("token");

    const [url, options] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toContain("/v1/usage");
    expect((options.headers as Record<string, string>).Authorization).toBe("Bearer token");
    expect(usage).toEqual({
      plan: "free",
      limits: { dynamicQrCodes: 10 },
      usage: { dynamicQrCodes: 3 },
      totals: { dynamicQrCodes: 4, scans: 128 },
    });
  });
});
