import { test as base, expect, type APIRequestContext, type Page } from "@playwright/test";
import { userAStorageState } from "./auth-storage-state";
import { E2E_TEST_EMAIL, E2E_TEST_PASSWORD, loadE2ESupabaseConfig } from "./supabase-admin";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

interface Fixtures {
  /**
   * `dynamic-qr.spec.ts` reuses ONE fixed, never-recreated Supabase test
   * account across every run (local and CI, indefinitely — see
   * supabase-admin.ts). This sprint added a 10-active-dynamic-QR-per-user
   * limit; without cleanup, every suite run would leave its created QR
   * codes behind, and the account would permanently exceed the limit after
   * only two or three runs — turning every future "create" test into a
   * guaranteed failure, not an intermittent one. Call this right after
   * creating a QR in a test; its teardown deletes it via the real
   * delete-button UI (through the app, not a raw API call), falling back to
   * a direct API call if that fails, once the test finishes, whether it
   * passed or failed.
   */
  trackQrForCleanup: (id: string) => void;
}

/**
 * Sprint 6 replaced the old `window.confirm` with an in-app, accessible
 * confirmation dialog (see components/qr/delete-qr-dialog.tsx) — the trigger
 * button opens it, and a second, differently-labeled button inside the
 * dialog itself ("Delete") is what actually submits the deletion.
 */
async function deleteQr(page: Page, id: string): Promise<void> {
  await page.goto(`/dashboard/qr-codes/${id}`);
  await page.getByRole("button", { name: /delete qr code/i }).click();
  await page.getByRole("dialog").getByRole("button", { name: "Delete", exact: true }).click();
  // Anchored ($, with an optional query string for the app's own
  // `?deleted=1`) — unanchored, this pattern also matches the CURRENT
  // detail page URL (`/dashboard/qr-codes/{id}` contains the substring
  // `/dashboard/qr-codes` too), so the assertion was resolving immediately
  // instead of actually waiting for the post-delete redirect to the list
  // page. That made this function return "successfully" without the delete
  // having necessarily completed — the root cause of QRs leaking onto the
  // shared E2E account with no visible failure (see this file's
  // `trackQrForCleanup` doc comment).
  await expect(page).toHaveURL(/\/dashboard\/qr-codes(?:\?.*)?$/);
}

/**
 * Fallback for when the UI-based delete above fails (e.g. a dev-server
 * hiccup, or the page's session in a bad state mid-test) — a direct,
 * authoritative API call that doesn't depend on the page at all. Signs in
 * fresh rather than reusing the page's session, so it still works even if
 * that session is what's broken.
 */
async function deleteQrViaApi(request: APIRequestContext, id: string): Promise<void> {
  const config = loadE2ESupabaseConfig();
  if (!config) {
    throw new Error("No Supabase project configured for the API cleanup fallback.");
  }

  const tokenRes = await request.post(`${config.url}/auth/v1/token?grant_type=password`, {
    headers: { apikey: config.serviceRoleKey, "Content-Type": "application/json" },
    data: { email: E2E_TEST_EMAIL, password: E2E_TEST_PASSWORD },
  });
  const { access_token: accessToken } = (await tokenRes.json()) as { access_token?: string };
  if (!accessToken) {
    throw new Error("Failed to sign in for the API cleanup fallback.");
  }

  const deleteRes = await request.delete(`${API_URL}/v1/qr-codes/${id}`, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  // 404 is fine here too — it means the QR is already gone (e.g. the UI
  // delete above actually succeeded server-side before failing on the
  // client, such as the toHaveURL assertion timing out after a real delete).
  if (deleteRes.status() !== 204 && deleteRes.status() !== 404) {
    throw new Error(`API delete returned ${deleteRes.status()}`);
  }
}

export const test = base.extend<Fixtures>({
  trackQrForCleanup: async ({ page, request }, use) => {
    const ids: string[] = [];
    await use((id: string) => {
      ids.push(id);
    });

    const failures: string[] = [];
    for (const id of ids) {
      try {
        await deleteQr(page, id);
        continue;
      } catch (uiError) {
        try {
          await deleteQrViaApi(request, id);
        } catch (apiError) {
          failures.push(`${id} — UI delete failed (${uiError}); API fallback also failed (${apiError})`);
        }
      }
    }

    if (failures.length > 0) {
      // A cleanup failure that's only console.warn'd is invisible in normal
      // (non-verbose) reporter output for an otherwise-passing test — that's
      // exactly how this shared account silently accumulated debris past
      // its 10-active-dynamic-QR limit in the past (see the
      // e2e-test-environment memory / frontend/README.md's E2E section).
      // Failing loudly here trades one red test for not silently breaking
      // every future run on this account.
      throw new Error(`[dynamic-qr-fixture] failed to clean up QR code(s):\n${failures.join("\n")}`);
    }
  },
});

/**
 * A second export, only for tests that need to run pre-authenticated as the
 * primary E2E account (`dynamic-qr.spec.ts`'s "as an authenticated user"
 * describe block) — overriding the built-in `storageState` fixture (the
 * documented Playwright pattern for per-worker/per-context auth state,
 * see https://playwright.dev/docs/auth) to resolve to THIS WORKER'S
 * project-specific saved session (`testInfo.project.name`) rather than a
 * single static path. `chromium` and `mobile-chromium` run as separate,
 * concurrent projects; giving each its own independently-logged-in session
 * (see auth-storage-state.ts) is what makes that concurrency safe against
 * Supabase's refresh-token rotation — see dynamic-qr.spec.ts's
 * `mode: "serial"` comment for the full mechanism. Deliberately a SEPARATE
 * export from `test` above (not applied to it) — the file's unauthenticated
 * tests (the anonymous-visitor gate, the unknown-short-code 404) must keep
 * using a plain, unauthenticated context.
 */
export const authenticatedTest = test.extend({
  storageState: async ({}, use, testInfo) => {
    await use(userAStorageState(testInfo.project.name));
  },
});

/**
 * Same as `authenticatedTest`, but for `dynamic-qr-customization.spec.ts`'s
 * serial chain specifically — resolves to a session logged in separately
 * from `authenticatedTest`'s (see `userAStorageState`'s doc comment for why
 * two spec files can't safely share one persistent session here, even
 * though each is internally `mode: "serial"`).
 */
export const customizationAuthenticatedTest = test.extend({
  storageState: async ({}, use, testInfo) => {
    await use(userAStorageState(testInfo.project.name, "customization"));
  },
});

/**
 * Same as `customizationAuthenticatedTest`, but for `analytics.spec.ts`
 * (Sprint 8) — it previously used the plain `authenticatedTest` export
 * above, which resolves to the exact same session file as
 * `dynamic-qr.spec.ts`'s own serial block. Both files are internally
 * `mode: "serial"`, but nothing serializes one FILE's chain against
 * another's, so two files sharing one session file could still race each
 * other's Supabase refresh-token rotation. Confirmed as the source of an
 * intermittent flake under `--workers=2` that didn't reproduce with either
 * file run alone — its own chain removes the sharing that race needs.
 */
export const analyticsAuthenticatedTest = test.extend({
  storageState: async ({}, use, testInfo) => {
    await use(userAStorageState(testInfo.project.name, "analytics"));
  },
});

export { expect };
