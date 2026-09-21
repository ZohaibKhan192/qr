import { afterEach, describe, expect, it, vi } from "vitest";
import {
  createDynamicQrCode,
  deleteQrCode,
  getQrAnalytics,
  getQrCode,
  listQrCodes,
  updateQrCode,
} from "@/lib/api/qr-codes";

function jsonResponse(body: unknown, init: { status?: number } = {}) {
  return new Response(JSON.stringify(body), {
    status: init.status ?? 200,
    headers: { "content-type": "application/json" },
  });
}

describe("lib/api/qr-codes", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("createDynamicQrCode sends type=url, mode=dynamic, and the Idempotency-Key header", async () => {
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse({ data: { id: "qr-1" } }));
    vi.stubGlobal("fetch", fetchMock);

    await createDynamicQrCode(
      "token",
      { name: "My Site", destinationUrl: "https://example.com" },
      "idem-key-1",
    );

    const [url, options] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toContain("/v1/qr-codes");
    expect(options.method).toBe("POST");
    expect((options.headers as Record<string, string>)["Idempotency-Key"]).toBe("idem-key-1");
    expect((options.headers as Record<string, string>).Authorization).toBe("Bearer token");
    expect(JSON.parse(options.body as string)).toEqual({
      name: "My Site",
      type: "url",
      mode: "dynamic",
      destinationUrl: "https://example.com",
    });
  });

  it("listQrCodes encodes limit/cursor as query params", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValue(jsonResponse({ data: [], pagination: { nextCursor: null } }));
    vi.stubGlobal("fetch", fetchMock);

    await listQrCodes("token", { limit: 10, cursor: "abc123" });

    const [url] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toContain("limit=10");
    expect(url).toContain("cursor=abc123");
  });

  it("listQrCodes omits the query string entirely when no options are given", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValue(jsonResponse({ data: [], pagination: { nextCursor: null } }));
    vi.stubGlobal("fetch", fetchMock);

    await listQrCodes("token");

    const [url] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url.endsWith("/v1/qr-codes")).toBe(true);
  });

  it("getQrCode requests the correct resource URL", async () => {
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse({ data: { id: "qr-1" } }));
    vi.stubGlobal("fetch", fetchMock);

    await getQrCode("token", "qr-1");

    const [url] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toContain("/v1/qr-codes/qr-1");
  });

  it("updateQrCode sends a PATCH with only the given fields", async () => {
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse({ data: { id: "qr-1" } }));
    vi.stubGlobal("fetch", fetchMock);

    await updateQrCode("token", "qr-1", { status: "disabled" });

    const [url, options] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toContain("/v1/qr-codes/qr-1");
    expect(options.method).toBe("PATCH");
    expect(JSON.parse(options.body as string)).toEqual({ status: "disabled" });
  });

  it("deleteQrCode sends a DELETE to the resource URL", async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(null, { status: 204 }));
    vi.stubGlobal("fetch", fetchMock);

    await deleteQrCode("token", "qr-1");

    const [url, options] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toContain("/v1/qr-codes/qr-1");
    expect(options.method).toBe("DELETE");
  });

  it("getQrAnalytics requests the analytics endpoint for the given id with no range params by default", async () => {
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse({ data: { summary: { totalScans: 0 } } }));
    vi.stubGlobal("fetch", fetchMock);

    await getQrAnalytics("token", "qr-1");

    const [url] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toContain("/v1/analytics/qr-1");
    expect(url).not.toContain("from=");
    expect(url).not.toContain("to=");
  });

  it("getQrAnalytics sends from/to query params when a range is given", async () => {
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse({ data: { summary: { totalScans: 0 } } }));
    vi.stubGlobal("fetch", fetchMock);

    await getQrAnalytics("token", "qr-1", { from: "2026-09-01", to: "2026-09-07" });

    const [url] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toContain("/v1/analytics/qr-1?");
    expect(url).toContain("from=2026-09-01");
    expect(url).toContain("to=2026-09-07");
  });
});
