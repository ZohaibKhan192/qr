import path from "node:path";
import { existsSync, mkdirSync, writeFileSync } from "node:fs";

/**
 * Plain constants/paths only — no `test`/`setup` calls here. `auth.setup.ts`
 * (the actual login step) and `dynamic-qr.spec.ts` (the consumer, via
 * `test.use({ storageState })`) both import from this module instead of
 * from each other, so importing the storage-state paths into a spec file
 * can never re-register `auth.setup.ts`'s own `setup(...)` test cases into
 * that spec file's suite.
 *
 * One storage-state file per (user, Playwright *project*) pair, not just
 * per user (Sprint 4.2). `playwright.config.ts` runs `chromium` and
 * `mobile-chromium` as separate projects, in parallel with each other.
 * Supabase rotates the refresh token on every successful refresh, and
 * `src/proxy.ts` refreshes on every navigation — if both projects' tests
 * loaded the SAME saved session, whichever project's request refreshed
 * first would silently invalidate the other's refresh token mid-run
 * ("Your session has expired"), even with the same-project tests already
 * serialized (see dynamic-qr.spec.ts's `mode: "serial"` comment). Giving
 * each project its own independently-logged-in session (its own distinct
 * refresh token from the start) removes the sharing that race depends on.
 */
const AUTH_DIR = path.join(__dirname, "..", ".auth");
export const PROJECT_NAMES = ["chromium", "mobile-chromium"] as const;
export type E2EProjectName = (typeof PROJECT_NAMES)[number];

function storageStatePath(user: "a" | "b", project: string, suite?: string): string {
  const suffix = suite ? `.${suite}` : "";
  return path.join(AUTH_DIR, `user-${user}.${project}${suffix}.json`);
}

/**
 * `suite` gives a spec file its own independently-logged-in session,
 * distinct from any other suite reusing the same (user, project) pair.
 * `dynamic-qr.spec.ts` and `dynamic-qr-customization.spec.ts` each run
 * their own `mode: "serial"` block of `authenticatedTest`s against user A
 * on the same project — serial *within* a file was never enough, because
 * nothing stops Playwright from running the two FILES' serial blocks
 * concurrently with each other. Two chains refreshing the same saved
 * session hits the exact refresh-token-rotation race the per-project
 * split above exists to avoid (see this file's header comment) — just one
 * file-pair up instead of one project-pair up. Passing a `suite` gives
 * `dynamic-qr-customization.spec.ts` its own refresh-token chain instead.
 */
export function userAStorageState(project: string, suite?: string): string {
  return storageStatePath("a", project, suite);
}

export function userBStorageState(project: string, suite?: string): string {
  return storageStatePath("b", project, suite);
}

mkdirSync(AUTH_DIR, { recursive: true });

// dynamic-qr.spec.ts references these paths via `test.use({ storageState })`
// unconditionally (it can't know yet whether auth.setup.ts's logins ran or
// were skipped — that's decided per-test by its own `test.skip(!config, ...)`).
// Playwright resolves `storageState` while building the browser context,
// before a test's own skip check runs, so every file must exist either way.
// When no real Supabase project is configured, auth.setup.ts's tests skip
// themselves and this empty placeholder is what dynamic-qr.spec.ts's
// (also-skipped) tests end up pointed at instead of a missing-file error.
const EMPTY_STORAGE_STATE = JSON.stringify({ cookies: [], origins: [] });
for (const project of PROJECT_NAMES) {
  const files = [
    userAStorageState(project),
    userBStorageState(project),
    userAStorageState(project, "customization"),
    userAStorageState(project, "analytics"),
  ];
  for (const file of files) {
    if (!existsSync(file)) {
      writeFileSync(file, EMPTY_STORAGE_STATE);
    }
  }
}
