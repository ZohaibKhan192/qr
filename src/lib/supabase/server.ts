import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { env } from "@/lib/env";

/**
 * Supabase client for Server Components, Server Actions, and Route
 * Handlers. Reads/writes the session via the Next.js `cookies()` API.
 *
 * `setAll` is wrapped in try/catch because Server Components cannot set
 * cookies — that's expected and harmless as long as `proxy.ts` is refreshing
 * the session on every navigation (see `src/lib/supabase/middleware.ts`).
 */
export async function createClient() {
  const cookieStore = await cookies();

  return createServerClient(
    env.NEXT_PUBLIC_SUPABASE_URL,
    env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            for (const { name, value, options } of cookiesToSet) {
              cookieStore.set(name, value, options);
            }
          } catch {
            // Called from a Server Component render — ignored.
          }
        },
      },
    },
  );
}
