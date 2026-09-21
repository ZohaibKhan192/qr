import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { DASHBOARD_HOME, LOGIN_ROUTE, RESET_PASSWORD_ROUTE } from "@/constants/routes";

function isSafeNextPath(next: string | null): next is string {
  return typeof next === "string" && next.startsWith("/") && !next.startsWith("//");
}

/**
 * Completes Supabase's PKCE email-link flows (signup confirmation, password
 * recovery, magic link) by exchanging the `code` query param for a session.
 * OAuth providers, if added later, land here too.
 */
export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl;
  const code = searchParams.get("code");
  const type = searchParams.get("type");
  const next = searchParams.get("next");

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);

    if (!error) {
      if (type === "recovery") {
        return NextResponse.redirect(`${origin}${RESET_PASSWORD_ROUTE}`);
      }
      return NextResponse.redirect(
        `${origin}${isSafeNextPath(next) ? next : DASHBOARD_HOME}`,
      );
    }
  }

  return NextResponse.redirect(`${origin}${LOGIN_ROUTE}?error=auth_callback_failed`);
}
