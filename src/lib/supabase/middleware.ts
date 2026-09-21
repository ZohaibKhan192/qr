import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { env } from "@/lib/env";
import { isProtectedRoute, isAuthOnlyRoute, matchQrCodeDetailRoute, DASHBOARD_HOME, LOGIN_ROUTE } from "@/constants/routes";
import { getQrCode } from "@/lib/api/qr-codes";
import { ApiError } from "@/lib/api/errors";

/**
 * `/dashboard/qr-codes/[id]` has a `loading.tsx`, so the page streams: React
 * starts flushing the loading fallback (committing a 200 status) before the
 * page component's own `await`s — including the one that decides whether to
 * call `notFound()` — ever run. Once streaming starts, the status can't
 * change (see Next.js's `loading.js` docs, "Status Codes"). The documented
 * fix is to resolve existence/ownership in `proxy` instead, before any
 * rendering starts, and rewrite to an unmatched path so the App Router's
 * default (non-streamed, statically prerendered) not-found page is served
 * with a genuine 404. Content isolation was never the gap here — `getQrCode`
 * already returns the same 404 for "not found" and "owned by someone else";
 * this only fixes the HTTP status.
 */
async function rewriteMissingQrCodeToNotFound(
  request: NextRequest,
  response: NextResponse,
  accessToken: string | undefined,
): Promise<NextResponse> {
  const id = matchQrCodeDetailRoute(request.nextUrl.pathname);
  if (!id || !accessToken) {
    return response;
  }

  try {
    await getQrCode(accessToken, id);
  } catch (error) {
    if (error instanceof ApiError && (error.status === 404 || error.status === 400)) {
      return NextResponse.rewrite(new URL("/__not-found__", request.url));
    }
    // Network/5xx failure here isn't authoritative — let the request
    // through so the page's own fetch and error boundary handle it.
  }

  return response;
}

/**
 * Refreshes the Supabase session on every navigation (so Server Components
 * downstream always see a valid, non-expired token) and performs an
 * *optimistic* redirect for protected/auth-only routes based on that
 * session.
 *
 * This is a fast-path UX check only — it reads the session cookie, nothing
 * more. It is never the only authorization boundary: the backend verifies
 * the token again on every API call, and the dashboard layout re-checks via
 * the DAL (`src/lib/auth/dal.ts`).
 */
export async function updateSession(request: NextRequest): Promise<NextResponse> {
  let response = NextResponse.next({ request });

  const supabase = createServerClient(
    env.NEXT_PUBLIC_SUPABASE_URL,
    env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          for (const { name, value } of cookiesToSet) {
            request.cookies.set(name, value);
          }
          response = NextResponse.next({ request });
          for (const { name, value, options } of cookiesToSet) {
            response.cookies.set(name, value, options);
          }
        },
      },
    },
  );

  const { data } = await supabase.auth.getClaims();
  const isAuthenticated = data?.claims != null;
  const path = request.nextUrl.pathname;

  if (isProtectedRoute(path) && !isAuthenticated) {
    const redirectUrl = new URL(LOGIN_ROUTE, request.url);
    redirectUrl.searchParams.set("next", path);
    return NextResponse.redirect(redirectUrl);
  }

  if (isAuthOnlyRoute(path) && isAuthenticated) {
    return NextResponse.redirect(new URL(DASHBOARD_HOME, request.url));
  }

  if (isAuthenticated && matchQrCodeDetailRoute(path)) {
    const { data: sessionData } = await supabase.auth.getSession();
    response = await rewriteMissingQrCodeToNotFound(request, response, sessionData.session?.access_token);
  }

  return response;
}
