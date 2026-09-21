/**
 * Mirrors the backend's `{ error: { code, message } }` envelope
 * (see docs/backend/08_API_SPECIFICATION.md) plus the status code and, when
 * present, the `X-Request-ID` response header for support/debugging.
 */
export class ApiError extends Error {
  public readonly status: number;
  public readonly code: string;
  public readonly requestId: string | null;

  constructor(status: number, code: string, message: string, requestId: string | null) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
    this.requestId = requestId;
  }

  /** A message safe to show a user directly, never raw/internal error text. */
  get userMessage(): string {
    if (this.status >= 500) {
      return "Something went wrong on our end. Please try again in a moment.";
    }
    if (this.status === 401) {
      return "Your session has expired. Please sign in again.";
    }
    if (this.status === 429) {
      return "You're doing that too much. Please slow down and try again shortly.";
    }
    return this.message || "The request could not be processed.";
  }
}

/** A request never reached the server (offline, DNS, CORS, timeout, etc.). */
export class NetworkError extends Error {
  constructor(cause: unknown) {
    super("Unable to reach the server. Check your connection and try again.");
    this.name = "NetworkError";
    this.cause = cause;
  }
}
