import { afterEach, describe, expect, it, vi } from "vitest";
import { completeAsset, deleteAsset, presignAsset, uploadLogoAsset, uploadToPresignedUrl } from "@/lib/api/assets";

function jsonResponse(body: unknown, init: { status?: number } = {}) {
  return new Response(JSON.stringify(body), {
    status: init.status ?? 200,
    headers: { "content-type": "application/json" },
  });
}

function makeFile(name = "logo.png", type = "image/png", content = "fake-bytes"): File {
  return new File([content], name, { type });
}

describe("lib/api/assets", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("presignAsset posts filename/mimeType/sizeBytes and returns the presigned upload", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValue(jsonResponse({ data: { asset: { id: "asset-1", status: "pending" }, uploadUrl: "https://r2.example/put", expiresAt: "2026-01-01T00:00:00Z" } }));
    vi.stubGlobal("fetch", fetchMock);

    const result = await presignAsset("token", { filename: "logo.png", mimeType: "image/png", sizeBytes: 1024 });

    const [url, options] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toContain("/v1/assets/presign");
    expect(options.method).toBe("POST");
    expect((options.headers as Record<string, string>).Authorization).toBe("Bearer token");
    expect(JSON.parse(options.body as string)).toEqual({ filename: "logo.png", mimeType: "image/png", sizeBytes: 1024 });
    expect(result.asset.id).toBe("asset-1");
    expect(result.uploadUrl).toBe("https://r2.example/put");
  });

  it("uploadToPresignedUrl PUTs the file directly to the given URL with its content type, no Authorization header", async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(null, { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);
    const file = makeFile();

    await uploadToPresignedUrl("https://r2.example/put?sig=abc", file);

    const [url, options] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toBe("https://r2.example/put?sig=abc");
    expect(options.method).toBe("PUT");
    expect((options.headers as Record<string, string>)["Content-Type"]).toBe("image/png");
    expect((options.headers as Record<string, string>).Authorization).toBeUndefined();
    expect(options.body).toBe(file);
  });

  it("uploadToPresignedUrl throws when the direct R2 upload fails", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(null, { status: 403 })));
    await expect(uploadToPresignedUrl("https://r2.example/put", makeFile())).rejects.toThrow();
  });

  it("completeAsset posts to the completion endpoint", async () => {
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse({ data: { id: "asset-1", status: "complete" } }));
    vi.stubGlobal("fetch", fetchMock);

    const asset = await completeAsset("token", "asset-1");

    const [url, options] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toContain("/v1/assets/asset-1/complete");
    expect(options.method).toBe("POST");
    expect(asset.status).toBe("complete");
  });

  it("deleteAsset sends a DELETE to the asset's resource URL", async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(null, { status: 204 }));
    vi.stubGlobal("fetch", fetchMock);

    await deleteAsset("token", "asset-1");

    const [url, options] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toContain("/v1/assets/asset-1");
    expect(options.method).toBe("DELETE");
  });

  it("uploadLogoAsset runs presign -> upload -> complete in order and returns the completed asset", async () => {
    const calls: string[] = [];
    const fetchMock = vi.fn().mockImplementation((url: string, options: RequestInit) => {
      if (url.includes("/v1/assets/presign")) {
        calls.push("presign");
        return Promise.resolve(
          jsonResponse({ data: { asset: { id: "asset-9", status: "pending" }, uploadUrl: "https://r2.example/put", expiresAt: "x" } }),
        );
      }
      if (url === "https://r2.example/put") {
        calls.push("upload");
        expect(options.method).toBe("PUT");
        return Promise.resolve(new Response(null, { status: 200 }));
      }
      if (url.includes("/complete")) {
        calls.push("complete");
        return Promise.resolve(jsonResponse({ data: { id: "asset-9", status: "complete", width: 32, height: 32 } }));
      }
      throw new Error(`Unexpected fetch to ${url}`);
    });
    vi.stubGlobal("fetch", fetchMock);

    const asset = await uploadLogoAsset("token", makeFile());

    expect(calls).toEqual(["presign", "upload", "complete"]);
    expect(asset.id).toBe("asset-9");
    expect(asset.status).toBe("complete");
  });

  it("uploadLogoAsset propagates a presign failure without attempting the upload", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ error: { code: "ASSET_TYPE_NOT_ALLOWED", message: "Nope." } }), { status: 400 }),
    );
    vi.stubGlobal("fetch", fetchMock);

    await expect(uploadLogoAsset("token", makeFile())).rejects.toThrow();
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});
