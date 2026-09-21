import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { readFileSync } from "node:fs";
import path from "node:path";

/**
 * Test-only helper for the auth E2E spec. Uses the Supabase service-role
 * key to provision a known, pre-confirmed test user via the Admin API —
 * this sidesteps needing to click a real confirmation email in an
 * automated test. Only ever imported from `e2e/`, never from app code:
 * the service-role key must never reach the browser bundle.
 */

export interface E2ESupabaseConfig {
  url: string;
  serviceRoleKey: string;
}

/**
 * Reads `.env.e2e.local` directly rather than via `process.env` (Sprint 7)
 * — `playwright.config.ts` deliberately never calls `process.loadEnvFile`
 * on this file, because that would also hand the service-role key to the
 * `next dev` child process it spawns (`webServer` inherits the parent's
 * env). Reading the file here, only when this function is actually called,
 * keeps the key out of `process.env` entirely.
 */
function readServiceRoleKeyFromEnvFile(): string | undefined {
  try {
    const contents = readFileSync(path.join(__dirname, "..", "..", ".env.e2e.local"), "utf8");
    const match = /^SUPABASE_SERVICE_ROLE_KEY=(.*)$/m.exec(contents);
    return match?.[1]?.trim() || undefined;
  } catch {
    return undefined;
  }
}

export function loadE2ESupabaseConfig(): E2ESupabaseConfig | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = readServiceRoleKeyFromEnvFile();

  if (!url || !serviceRoleKey || url.includes("placeholder")) {
    return null;
  }
  return { url, serviceRoleKey };
}

export const E2E_TEST_EMAIL = "qrforge-e2e@example.com";
export const E2E_TEST_PASSWORD = "Qrforge-E2E-Test-Password-1!";

// A second, distinct account for ownership/cross-user E2E specs (dynamic QR
// isolation) — never reused as the primary auth-flow user above.
export const E2E_TEST_EMAIL_2 = "qrforge-e2e-2@example.com";
export const E2E_TEST_PASSWORD_2 = "Qrforge-E2E-Test-Password-2!";

// `ReturnType<typeof createClient>` picks the wrong overload of the
// (overloaded, generic) `createClient` here, producing a type that doesn't
// match the actual client built below with no explicit Database generic —
// a bare `SupabaseClient` (default type params) matches it correctly.
async function findExistingUser(admin: SupabaseClient, email: string) {
  const { data } = await admin.auth.admin.listUsers();
  return data?.users.find((user) => user.email === email) ?? null;
}

/**
 * Creates a pre-confirmed test user for the E2E specs, once ever.
 *
 * With Playwright's `fullyParallel` mode, `beforeAll` runs once per worker
 * process (not once per file), so multiple workers — and multiple runs over
 * time — call this concurrently/repeatedly for the same fixed email. Two
 * failure modes had to be designed around, not just one:
 *
 *  1. A plain "check then create" has a TOCTOU race where two workers both
 *     see no existing user and both call `createUser`.
 *  2. Calling `updateUserById({ password })` on an ALREADY-existing user —
 *     even to (re)set it to the exact same value — revokes that user's
 *     existing sessions/refresh tokens on Supabase's side. With several
 *     workers racing this in the same run, a later worker's "just make sure
 *     the password is right" call can silently invalidate an earlier
 *     worker's already-logged-in session mid-test, producing intermittent,
 *     hard-to-diagnose 401s partway through unrelated tests.
 *
 * So: only ever set the password at the moment of first creation. Every
 * other case just verifies the user exists and leaves it alone — this
 * fixture's password is a fixed constant, never changed externally, so
 * there is nothing to "fix up" on a user that already exists.
 */
export async function ensureE2ETestUser(
  config: E2ESupabaseConfig,
  email: string = E2E_TEST_EMAIL,
  password: string = E2E_TEST_PASSWORD,
): Promise<void> {
  const admin = createClient(config.url, config.serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  if (await findExistingUser(admin, email)) {
    return;
  }

  const { error } = await admin.auth.admin.createUser({ email, password, email_confirm: true });
  if (!error) {
    return;
  }

  // Another worker won the create race — that's fine, the user now exists
  // with the password/confirmation *that worker* set (the same constant
  // this one would have used), so there's nothing left to do here.
  if (await findExistingUser(admin, email)) {
    return;
  }

  throw new Error(`Failed to provision the E2E test user (${email}): ${error.message}`);
}
