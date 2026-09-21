import { describe, expect, it } from "vitest";
import { DEFAULT_CUSTOMIZATION, fromApiCustomization, toApiCustomizationPatch } from "@/lib/qr/customization";
import type { QrCustomization } from "@/types/api";

const SAVED: QrCustomization = {
  foregroundColor: "#112233",
  backgroundColor: "#ffffff",
  dotsType: "classy",
  cornersSquareType: "square",
  cornersDotType: "dot",
  margin: 8,
  errorCorrectionLevel: "Q",
  logoAssetId: "asset-1",
  logoUrl: "https://r2.example/signed-get",
  logoSizeRatio: 0.25,
  hideBackgroundDots: false,
};

describe("fromApiCustomization", () => {
  it("falls back to the client defaults when nothing has been saved yet", () => {
    expect(fromApiCustomization(null)).toEqual(DEFAULT_CUSTOMIZATION);
    expect(fromApiCustomization(undefined)).toEqual(DEFAULT_CUSTOMIZATION);
  });

  it("maps a saved customization's fields onto the renderer's shape", () => {
    const result = fromApiCustomization(SAVED);
    expect(result.foregroundColor).toBe("#112233");
    expect(result.dotsType).toBe("classy");
    expect(result.margin).toBe(8);
    expect(result.errorCorrectionLevel).toBe("Q");
    expect(result.logo).toEqual({ objectUrl: "https://r2.example/signed-get", sizeRatio: 0.25, hideBackgroundDots: false });
  });

  it("treats a logo reference with no resolvable signed URL as no logo", () => {
    const result = fromApiCustomization({ ...SAVED, logoUrl: null });
    expect(result.logo).toBeNull();
  });

  it("treats a null logoAssetId as no logo even if logoUrl were somehow set", () => {
    const result = fromApiCustomization({ ...SAVED, logoAssetId: null });
    expect(result.logo).toBeNull();
  });
});

describe("toApiCustomizationPatch", () => {
  it("maps every renderer field to the API's request shape", () => {
    const local = fromApiCustomization(SAVED);
    const patch = toApiCustomizationPatch(local, undefined);

    expect(patch).toMatchObject({
      foregroundColor: "#112233",
      backgroundColor: "#ffffff",
      dotsType: "classy",
      cornersSquareType: "square",
      cornersDotType: "dot",
      margin: 8,
      errorCorrectionLevel: "Q",
      logoSizeRatio: 0.25,
      hideBackgroundDots: false,
    });
    expect(patch.logoAssetId).toBeUndefined();
  });

  it("omits logoSizeRatio/hideBackgroundDots entirely when there is no logo", () => {
    const patch = toApiCustomizationPatch(DEFAULT_CUSTOMIZATION, undefined);
    expect(patch.logoSizeRatio).toBeUndefined();
    expect(patch.hideBackgroundDots).toBeUndefined();
  });

  it("threads a new logoAssetId through as given, independent of the local logo state", () => {
    const patch = toApiCustomizationPatch(DEFAULT_CUSTOMIZATION, "new-asset-id");
    expect(patch.logoAssetId).toBe("new-asset-id");
  });

  it("threads an explicit null through to clear a previously-saved logo", () => {
    const local = fromApiCustomization(SAVED);
    const patch = toApiCustomizationPatch({ ...local, logo: null }, null);
    expect(patch.logoAssetId).toBeNull();
  });
});
