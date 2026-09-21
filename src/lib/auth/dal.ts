import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { LOGIN_ROUTE } from "@/constants/routes";

export interface AuthSession {
  userId: string;
  email?: string;
  /** Forwarded as `Authorization: Bearer <accessToken>` to the backend API. */
  accessToken: string;
}

/**
 * Data Access Layer: the single place that verifies a request's session.
 * Memoized per request with React's `cache()` so multiple Server
 * Components/Actions calling this during one render only verify once.
 *
 * Verification uses `getClaims()` (asymmetric JWT verification, not a raw
 * decode) rather than trusting `getSession()`'s user object directly. The
 * backend independently re-verifies the token on every API call — this is
 * a UX-level check, not the security boundary.
 */
export const getSession = cache(async (): Promise<AuthSession | null> => {
  const supabase = await createClient();

  const { data: claimsData, error: claimsError } = await supabase.auth.getClaims();
  if (claimsError || !claimsData?.claims) {
    return null;
  }

  const { data: sessionData } = await supabase.auth.getSession();
  const accessToken = sessionData.session?.access_token;
  if (!accessToken) {
    return null;
  }

  const { claims } = claimsData;
  return {
    userId: claims.sub,
    email: typeof claims.email === "string" ? claims.email : undefined,
    accessToken,
  };
});

/** Redirects to `/login` if there is no valid session; otherwise returns it. */
export async function requireSession(): Promise<AuthSession> {
  const session = await getSession();
  if (!session) {
    redirect(LOGIN_ROUTE);
  }
  return session;
}
