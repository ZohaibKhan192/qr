import { test as setup, expect } from "@playwright/test";
import {
  E2E_TEST_EMAIL,
  E2E_TEST_PASSWORD,
  E2E_TEST_EMAIL_2,
  E2E_TEST_PASSWORD_2,
  ensureE2ETestUser,
  loadE2ESupabaseConfig,
} from "./support/supabase-admin";
import { PROJECT_NAMES, userAStorageState, userBStorageState } from "./support/auth-storage-state";

/**
 * Runs once (as the "setup" project — see playwright.config.ts's
 * `dependencies`) before the real spec projects, instead of every spec file
 * logging in through the UI on its own. `dynamic-qr.spec.ts` previously
 * called the real login form once per test (5+ times) for the SAME fixed
 * account; under `fullyParallel` + multiple workers, that meant several
 * concurrent password-grant requests to Supabase Auth for one account, the
 * leading suspect for the intermittent "passes 7/7 alone, fails under 4
 * workers" flake this project has previously reported. `auth.spec.ts` is
 * intentionally untouched — it's the spec that tests the login form itself,
 * so it keeps doing real UI logins.
 *
 * One login per (user, Playwright project) pair — see
 * support/auth-storage-state.ts's header comment for why a single shared
 * session per user isn't safe once `chromium` and `mobile-chromium` (two
 * separate, concurrently-running projects) both consume it: Supabase's
 * refresh-token rotation means two contexts sharing one session can race
 * on `src/proxy.ts`'s per-navigation refresh, and the loser gets logged
 * out mid-test. Serialized (`mode: "serial"`) so these ~4 logins never run
 * concurrently against each other either — an earlier version of this file
 * ran the (then 2) logins in parallel and hit a transient failure from
 * that alone; there's no time pressure here (this runs once per suite
 * run), so trading a few extra seconds for reliability is a clear win.
 */
const config = loadE2ESupabaseConfig();

setup.describe.configure({ mode: "serial" });

async function loginAndSaveState(
  page: import("@playwright/test").Page,
  email: string,
  password: string,
  storageStatePath: string,
) {
  await page.goto("/login");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password").fill(password);
  await page.getByRole("button", { name: "Log in" }).click();
  await expect(page).toHaveURL(/\/dashboard$/);
  await page.context().storageState({ path: storageStatePath });
}

for (const project of PROJECT_NAMES) {
  setup(`authenticate primary E2E test user (${project})`, async ({ page }) => {
    setup.skip(!config, "No real Supabase project configured — see e2e/dynamic-qr.spec.ts.");
    await ensureE2ETestUser(config!, E2E_TEST_EMAIL, E2E_TEST_PASSWORD);
    await loginAndSaveState(page, E2E_TEST_EMAIL, E2E_TEST_PASSWORD, userAStorageState(project));
  });

  setup(`authenticate secondary E2E test user (${project})`, async ({ page }) => {
    setup.skip(!config, "No real Supabase project configured — see e2e/dynamic-qr.spec.ts.");
    await ensureE2ETestUser(config!, E2E_TEST_EMAIL_2, E2E_TEST_PASSWORD_2);
    await loginAndSaveState(page, E2E_TEST_EMAIL_2, E2E_TEST_PASSWORD_2, userBStorageState(project));
  });

  // A second, independent login for the SAME primary user — gives
  // dynamic-qr-customization.spec.ts's serial chain its own refresh-token
  // chain, so it can't race dynamic-qr.spec.ts's serial chain for a
  // concurrent refresh on the shared session (see auth-storage-state.ts's
  // `userAStorageState` doc comment).
  setup(`authenticate primary E2E test user for the customization suite (${project})`, async ({ page }) => {
    setup.skip(!config, "No real Supabase project configured — see e2e/dynamic-qr.spec.ts.");
    await ensureE2ETestUser(config!, E2E_TEST_EMAIL, E2E_TEST_PASSWORD);
    await loginAndSaveState(page, E2E_TEST_EMAIL, E2E_TEST_PASSWORD, userAStorageState(project, "customization"));
  });

  // Same reasoning again, for analytics.spec.ts (Sprint 8): before this, it
  // used the same unsuffixed `userAStorageState(project)` file as
  // dynamic-qr.spec.ts's own serial block — two different FILES' serial
  // chains, each internally serialized but never serialized against each
  // other, sharing one session. Confirmed as a real (if intermittent)
  // problem: a full-suite run at the documented `--workers=2` occasionally
  // flaked on either file with a timing/session symptom that didn't
  // reproduce when either file ran alone. Its own chain removes that.
  setup(`authenticate primary E2E test user for the analytics suite (${project})`, async ({ page }) => {
    setup.skip(!config, "No real Supabase project configured — see e2e/dynamic-qr.spec.ts.");
    await ensureE2ETestUser(config!, E2E_TEST_EMAIL, E2E_TEST_PASSWORD);
    await loginAndSaveState(page, E2E_TEST_EMAIL, E2E_TEST_PASSWORD, userAStorageState(project, "analytics"));
  });
}
