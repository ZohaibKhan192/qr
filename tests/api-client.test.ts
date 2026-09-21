import { afterEach, describe, expect, it, vi } from "vitest";
import { apiFetch } from "@/lib/api/client";
import { ApiError, NetworkError } from "@/lib/api/errors";

function jsonResponse(body: unknown, init: { status?: number; headers?: Record<string, string> } = {}) {
  return new Response(JSON.stringify(body), {
    status: init.status ?? 200,
    headers: { "content-type": "application/json", ...init.headers },
  });
}

describe("apiFetch", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("returns the parsed JSON body on success", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(jsonResponse({ data: { id: "abc" } })),
    );

    const result = await apiFetch<{ data: { id: string } }>("/v1/me", { accessToken: "token" });
    expect(result).toEqual({ data: { id: "abc" } });
  });

  it("sends the Authorization header only when an access token is given", async () => {
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse({ data: {} }));
    vi.stubGlobal("fetch", fetchMock);

    await apiFetch("/v1/me", { accessToken: "my-token" });

    const [, options] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect((options.headers as Record<string, string>).Authorization).toBe("Bearer my-token");
  });

  it("throws ApiError with the backend's code/message/status/requestId on a non-2xx response", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        jsonResponse(
          { error: { code: "VALIDATION_ERROR", message: "Bad input." } },
          { status: 400, headers: { "x-request-id": "req-123" } },
        ),
      ),
    );

    await expect(apiFetch("/v1/me", { method: "PATCH" })).rejects.toMatchObject({
      status: 400,
      code: "VALIDATION_ERROR",
      message: "Bad input.",
      requestId: "req-123",
    });
  });

  it("maps a 401 to a friendly session-expired message via ApiError.userMessage", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        jsonResponse({ error: { code: "UNAUTHORIZED", message: "Authentication is required." } }, { status: 401 }),
      ),
    );

    try {
      await apiFetch("/v1/me");
      expect.unreachable();
    } catch (error) {
      expect(error).toBeInstanceOf(ApiError);
      expect((error as ApiError).userMessage).toMatch(/session has expired/i);
    }
  });

  it("never leaks a raw 5xx server message to the user-facing message", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        jsonResponse(
          { error: { code: "INTERNAL_ERROR", message: "relation \"profiles\" does not exist" } },
          { status: 500 },
        ),
      ),
    );

    try {
      await apiFetch("/v1/me");
      expect.unreachable();
    } catch (error) {
      expect((error as ApiError).userMessage).not.toContain("relation");
    }
  });

  it("throws NetworkError when the request never reaches the server", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("Failed to fetch")));

    await expect(apiFetch("/v1/me")).rejects.toBeInstanceOf(NetworkError);
  });
});
