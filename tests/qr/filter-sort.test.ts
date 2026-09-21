import { describe, expect, it } from "vitest";
import { applyQrCodeListView, filterQrCodesByStatus, searchQrCodes, sortQrCodes } from "@/lib/qr/filter-sort";
import type { QrCode } from "@/types/api";

function makeQrCode(overrides: Partial<QrCode>): QrCode {
  return {
    id: "id",
    name: "My QR",
    type: "url",
    mode: "dynamic",
    destinationUrl: "https://example.com",
    shortCode: "ABC123",
    redirectUrl: "https://qrforge.test/r/ABC123",
    status: "active",
    createdAt: "2026-01-01T00:00:00.000Z",
    updatedAt: "2026-01-01T00:00:00.000Z",
    ...overrides,
  };
}

describe("searchQrCodes", () => {
  it("matches by name, destination URL, or short code, case-insensitively", () => {
    const qrCodes = [
      makeQrCode({ id: "1", name: "Menu QR", destinationUrl: "https://restaurant.example/menu" }),
      makeQrCode({ id: "2", name: "Business card", destinationUrl: "https://example.com/card", shortCode: "CARD01" }),
    ];

    expect(searchQrCodes(qrCodes, "menu").map((qr) => qr.id)).toEqual(["1"]);
    expect(searchQrCodes(qrCodes, "CARD01").map((qr) => qr.id)).toEqual(["2"]);
    expect(searchQrCodes(qrCodes, "example.com/card").map((qr) => qr.id)).toEqual(["2"]);
  });

  it("returns everything for an empty/whitespace query", () => {
    const qrCodes = [makeQrCode({ id: "1" }), makeQrCode({ id: "2" })];
    expect(searchQrCodes(qrCodes, "   ")).toHaveLength(2);
  });

  it("never throws on a null destination URL", () => {
    const qrCodes = [makeQrCode({ id: "1", destinationUrl: null })];
    expect(searchQrCodes(qrCodes, "example")).toEqual([]);
  });
});

describe("filterQrCodesByStatus", () => {
  const qrCodes = [makeQrCode({ id: "1", status: "active" }), makeQrCode({ id: "2", status: "disabled" })];

  it("passes everything through for 'all'", () => {
    expect(filterQrCodesByStatus(qrCodes, "all")).toHaveLength(2);
  });

  it("filters to only active or only disabled", () => {
    expect(filterQrCodesByStatus(qrCodes, "active").map((qr) => qr.id)).toEqual(["1"]);
    expect(filterQrCodesByStatus(qrCodes, "disabled").map((qr) => qr.id)).toEqual(["2"]);
  });
});

describe("sortQrCodes", () => {
  const qrCodes = [
    makeQrCode({ id: "older", createdAt: "2026-01-01T00:00:00.000Z" }),
    makeQrCode({ id: "newer", createdAt: "2026-06-01T00:00:00.000Z" }),
  ];

  it("orders newest first by default direction", () => {
    expect(sortQrCodes(qrCodes, "newest").map((qr) => qr.id)).toEqual(["newer", "older"]);
  });

  it("orders oldest first when asked", () => {
    expect(sortQrCodes(qrCodes, "oldest").map((qr) => qr.id)).toEqual(["older", "newer"]);
  });

  it("does not mutate the input array", () => {
    const original = [...qrCodes];
    sortQrCodes(qrCodes, "oldest");
    expect(qrCodes).toEqual(original);
  });
});

describe("applyQrCodeListView", () => {
  it("composes search, status filter, and sort together", () => {
    const qrCodes = [
      makeQrCode({ id: "1", name: "Alpha", status: "active", createdAt: "2026-01-01T00:00:00.000Z" }),
      makeQrCode({ id: "2", name: "Alpha disabled", status: "disabled", createdAt: "2026-02-01T00:00:00.000Z" }),
      makeQrCode({ id: "3", name: "Beta", status: "active", createdAt: "2026-03-01T00:00:00.000Z" }),
    ];

    const result = applyQrCodeListView(qrCodes, { query: "alpha", status: "active", order: "newest" });
    expect(result.map((qr) => qr.id)).toEqual(["1"]);
  });
});
