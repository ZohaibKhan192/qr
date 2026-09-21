import { env } from "@/lib/env";
import { ApiError, NetworkError } from "./errors";

export interface ApiRequestOptions {
  method?: "GET" | "POST" | "PATCH" | "PUT" | "DELETE";
  body?: unknown;
  /** Verified Supabase access token; omit for endpoints that don't require auth. */
  accessToken?: string;
  /** e.g. `{ "Idempotency-Key": "..." }` for retry-sensitive creation calls. */
  headers?: Record<string, string>;
  signal?: AbortSignal;
}

interface BackendErrorBody {
  error?: { code?: string; message?: string };
}

/**
 * The single place that talks to the QRForge backend
 * (`NEXT_PUBLIC_API_URL`, never a user- or client-supplied base URL).
 * Normalizes every failure into `ApiError` (a backend error response) or
 * `NetworkError` (the request never got a response), so callers never
 * handle raw `fetch` rejections or parse the error envelope themselves.
 */
export async function apiFetch<T>(path: string, options: ApiRequestOptions = {}): Promise<T> {
  const { method = "GET", body, accessToken, signal } = options;

  const headers: Record<string, string> = {
    Accept: "application/json",
    ...options.headers,
  };
  if (body !== undefined) {
    headers["Content-Type"] = "application/json";
  }
  if (accessToken) {
    headers.Authorization = `Bearer ${accessToken}`;
  }

  let response: Response;
  try {
    response = await fetch(`${env.NEXT_PUBLIC_API_URL}${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal,
      credentials: "omit",
    });
  } catch (cause) {
    throw new NetworkError(cause);
  }

  const requestId = response.headers.get("x-request-id");

  if (!response.ok) {
    let parsedBody: BackendErrorBody = {};
    try {
      parsedBody = (await response.json()) as BackendErrorBody;
    } catch {
      // Non-JSON error body (e.g. an upstream proxy error) — fall through to generic handling.
    }
    throw new ApiError(
      response.status,
      parsedBody.error?.code ?? "UNKNOWN_ERROR",
      parsedBody.error?.message ?? "The request could not be processed.",
      requestId,
    );
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return (await response.json()) as T;
}
