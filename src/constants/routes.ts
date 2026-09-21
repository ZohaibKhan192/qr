export const LOGIN_ROUTE = "/login";
export const SIGNUP_ROUTE = "/signup";
export const FORGOT_PASSWORD_ROUTE = "/forgot-password";
export const RESET_PASSWORD_ROUTE = "/reset-password";
export const DASHBOARD_HOME = "/dashboard";

/** Route prefixes that require an authenticated session. */
const PROTECTED_PREFIXES = ["/dashboard"];

/** Routes an already-authenticated visitor shouldn't see (redirected to the dashboard instead). */
const AUTH_ONLY_ROUTES = [LOGIN_ROUTE, SIGNUP_ROUTE, FORGOT_PASSWORD_ROUTE];

export function isProtectedRoute(pathname: string): boolean {
  return PROTECTED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
}

export function isAuthOnlyRoute(pathname: string): boolean {
  return AUTH_ONLY_ROUTES.includes(pathname);
}

/**
 * A `/dashboard/qr-codes/:id` detail request — matches any single segment
 * except `new` (the create-QR page, not a QR id). Used by the proxy to
 * pre-check existence/ownership before the App Router starts streaming the
 * response; see `src/lib/supabase/middleware.ts` for why that matters.
 */
export function matchQrCodeDetailRoute(pathname: string): string | null {
  const match = /^\/dashboard\/qr-codes\/([^/]+)$/.exec(pathname);
  if (!match || match[1] === "new") {
    return null;
  }
  return match[1];
}
