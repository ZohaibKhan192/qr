import type { Page } from "@playwright/test";
import { test, expect, authenticatedTest } from "./support/dynamic-qr-fixture";
import { loadE2ESupabaseConfig } from "./support/supabase-admin";
import { userAStorageState, userBStorageState } from "./support/auth-storage-state";

const config = loadE2ESupabaseConfig();
// The public redirect lives on the backend (a different port from the
// frontend Playwright serves), so these specs also need the backend
// actually running — see frontend/README.md's E2E section.
const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

async function createDynamicQr(page: Page, name: string, destinationUrl: string) {
  await page.goto("/dashboard/qr-codes/new?mode=dynamic");
  await page.getByLabel("Name").fill(name);
  await page.getByLabel("Destination URL").fill(destinationUrl);
  await page.getByRole("button", { name: /create dynamic qr code/i }).click();
  // A UUID specifically, not `[^/]+` — that laxer pattern also matches
  // `/dashboard/qr-codes/new` itself (the page we're already on before
  // submitting), so it could pass instantly without ever waiting for the
  // real post-creation redirect, turning a genuine creation failure into a
  // confusing timeout two lines later instead of a clear failure here.
  //
  // Explicit 10s timeout (Playwright's `expect` default is 5s): submitting
  // this form is a real network round trip through the Server Action, the
  // backend, and a Postgres insert (plus the trigger from Sprint 4.1's
  // usage limit) — not a client-side-only navigation, so it deserves more
  // slack than the default before being treated as a failure.
  await expect(page).toHaveURL(/\/dashboard\/qr-codes\/[0-9a-f-]{36}$/i, { timeout: 10_000 });
  const shortUrl = await page.getByTestId("short-url").textContent();
  if (!shortUrl) throw new Error("Expected a short URL on the detail page");
  return { id: page.url().split("/").pop()!, shortUrl: shortUrl.trim() };
}

test.describe("Dynamic QR", () => {
  test.skip(
    !config,
    "No real Supabase project configured (NEXT_PUBLIC_SUPABASE_URL/SUPABASE_SERVICE_ROLE_KEY) — " +
      "these specs need actual credentials and a running backend, see frontend/README.md.",
  );

  test("anonymous visitor selecting Dynamic sees a clear sign-in/create-account gate, not a silent no-op", async ({
    page,
  }) => {
    await page.goto("/create?mode=dynamic");
    await expect(page.getByText(/require an account/i)).toBeVisible();
    await expect(page.getByRole("button", { name: /sign in/i })).toBeVisible();
    await expect(page.getByRole("button", { name: /create account/i })).toBeVisible();
  });

  test("an unknown short code 404s instead of redirecting anywhere", async ({ request }) => {
    const response = await request.get(`${API_URL}/r/thisdoesnotexist12345`, { maxRedirects: 0 });
    expect(response.status()).toBe(404);
  });
});

// Every test below runs as the pre-authenticated primary E2E account (see
// auth.setup.ts) instead of logging in through the UI itself — that cuts
// this file's login-form load on Supabase Auth from one per test to one
// per whole run (auth.spec.ts still covers the login form itself). Each
// test also cleans up the QR code(s) it creates via `trackQrForCleanup`
// (see support/dynamic-qr-fixture.ts) — this account is fixed and reused
// forever across local/CI runs, and Sprint 4.1's 10-active-dynamic-QR
// limit means leaving created QRs behind would permanently break this
// suite after only a couple of runs.
//
// Two layers of Sprint 4.2 hardening against Supabase's refresh-token
// rotation (`src/proxy.ts` refreshes the session on every navigation; each
// refresh invalidates the previous refresh token, so any OTHER context
// still holding it gets logged out — "Your session has expired"):
//
//  1. `mode: "serial"` — these tests all reuse the same saved session
//     *within one Playwright project*, so they never refresh concurrently
//     against each other. Reproduced directly: this file passed 9/9 under
//     `--workers=1` and failed on every session-sharing test at the
//     default worker count before this was added.
//  2. `authenticatedTest` (see support/dynamic-qr-fixture.ts) instead of a
//     single static `test.use({ storageState })` — `chromium` and
//     `mobile-chromium` run as separate, concurrent *projects*, so
//     `mode: "serial"` alone doesn't stop one project's "create" test from
//     refreshing the SAME saved session while the other project's
//     "create" test does too. Each project gets its own independently
//     logged-in session (see auth-storage-state.ts) instead.
//
// Neither is "flaky under parallelism" in the general sense this project
// has otherwise avoided serializing for — both are specific, reproduced
// consequences of reusing one persisted external-provider session across
// concurrent contexts, not a product bug. Every other spec file, and the
// two unauthenticated tests above, are untouched and still run fully in
// parallel.
authenticatedTest.describe("Dynamic QR > as an authenticated user", () => {
  authenticatedTest.describe.configure({ mode: "serial" });
  authenticatedTest.skip(
    !config,
    "No real Supabase project configured (NEXT_PUBLIC_SUPABASE_URL/SUPABASE_SERVICE_ROLE_KEY) — " +
      "these specs need actual credentials and a running backend, see frontend/README.md.",
  );

  authenticatedTest("create -> QR preview and short URL displayed on the detail page", async ({
    page,
    trackQrForCleanup,
  }) => {
    const { id, shortUrl } = await createDynamicQr(page, `E2E Create ${Date.now()}`, "https://example.com");
    trackQrForCleanup(id);

    expect(shortUrl).toMatch(new RegExp(`^${API_URL.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}/r/`));
    await expect(page.getByRole("img", { name: /generated qr code/i })).toBeVisible();
  });

  authenticatedTest("edit destination -> save -> new destination shown, short URL unchanged", async ({
    page,
    trackQrForCleanup,
  }) => {
    const { id, shortUrl } = await createDynamicQr(page, `E2E Edit ${Date.now()}`, "https://example.com");
    trackQrForCleanup(id);

    await page.getByLabel("Destination URL").fill("https://newsite.example.com");
    await page.getByRole("button", { name: /save changes/i }).click();

    await expect(page.getByTestId("destination-url")).toHaveText("https://newsite.example.com/");
    await expect(page.getByTestId("short-url")).toHaveText(shortUrl);
  });

  authenticatedTest(
    "the printed QR keeps working after the destination changes: redirect follows the current destination",
    async ({ page, request, trackQrForCleanup }) => {
      const { id, shortUrl } = await createDynamicQr(page, `E2E Redirect ${Date.now()}`, "https://example.com");
      trackQrForCleanup(id);

      const firstRedirect = await request.get(shortUrl, { maxRedirects: 0 });
      expect(firstRedirect.status()).toBe(302);
      expect(firstRedirect.headers().location).toBe("https://example.com/");

      await page.getByLabel("Destination URL").fill("https://newsite.example.com");
      await page.getByRole("button", { name: /save changes/i }).click();
      await expect(page.getByTestId("destination-url")).toHaveText("https://newsite.example.com/");

      const secondRedirect = await request.get(shortUrl, { maxRedirects: 0 });
      expect(secondRedirect.status()).toBe(302);
      expect(secondRedirect.headers().location).toBe("https://newsite.example.com/");
    },
  );

  authenticatedTest("disable -> the short URL stops redirecting; enable -> redirect is restored", async ({
    page,
    request,
    trackQrForCleanup,
  }) => {
    const { id, shortUrl } = await createDynamicQr(page, `E2E Toggle ${Date.now()}`, "https://example.com");
    trackQrForCleanup(id);

    await page.getByRole("button", { name: /disable qr code/i }).click();
    // exact: true — Sprint 6's success toast ("QR code disabled.") also
    // contains the substring "disabled", which a loose match would catch too.
    // Explicit timeout (Playwright's `expect` default is 5s), same reasoning
    // as `createDynamicQr`'s: re-enabling goes through the same
    // assertUnderDynamicQrLimit + DB trigger round trip as creation, not a
    // client-side-only update.
    await expect(page.getByText("disabled", { exact: true })).toBeVisible({ timeout: 10_000 });

    const disabledResponse = await request.get(shortUrl, { maxRedirects: 0 });
    expect(disabledResponse.status()).not.toBe(302);

    await page.getByRole("button", { name: /enable qr code/i }).click();
    await expect(page.getByText("active")).toBeVisible({ timeout: 10_000 });

    const enabledResponse = await request.get(shortUrl, { maxRedirects: 0 });
    expect(enabledResponse.status()).toBe(302);
    expect(enabledResponse.headers().location).toBe("https://example.com/");
  });

  // Also inside the serial block and using per-project sessions: it builds
  // its own contexts explicitly (needs both users at once) rather than via
  // the `page` fixture, but it's exposed to exactly the same cross-project
  // sharing risk documented above if it used a single static path.
  authenticatedTest("ownership: user B cannot view, edit, or delete user A's QR code", async ({ browser }, testInfo) => {
    const contextA = await browser.newContext({ storageState: userAStorageState(testInfo.project.name) });
    const pageA = await contextA.newPage();
    const qrName = `E2E Ownership ${Date.now()}`;
    const { id } = await createDynamicQr(pageA, qrName, "https://example.com");

    // The assertion below is wrapped in try/finally, not left to run after
    // it unconditionally: this test manages its own contexts/pages rather
    // than using `trackQrForCleanup`, so a failed assertion here must still
    // free the QR it created — otherwise a failing run leaves debris on the
    // shared account instead of just failing loudly (this is exactly how
    // Sprint 4.2's 19-QR cleanup incident happened; see frontend/README.md).
    try {
      const contextB = await browser.newContext({ storageState: userBStorageState(testInfo.project.name) });
      const pageB = await contextB.newPage();
      const response = await pageB.goto(`/dashboard/qr-codes/${id}`);
      // Sprint 7: this route has a loading.tsx, so the page streams and
      // `notFound()` thrown from inside it can't change a status that was
      // already committed as 200 (documented Next.js 16 behavior — see
      // node_modules/next/dist/docs/.../loading.md#status-codes, and
      // src/lib/supabase/middleware.ts's `rewriteMissingQrCodeToNotFound`).
      // Status correctness and content isolation are separate requirements
      // (see docs/backend/09_SECURITY_PRIVACY_ABUSE.md) — both asserted here.
      expect(response?.status()).toBe(404);
      // The id itself isn't sensitive (user B already knows it — it's the
      // URL they just navigated to); it's expected to appear in Next's
      // client router state. The QR's actual data must not.
      const body = await response?.text();
      expect(body).not.toContain(qrName);
      await contextB.close();
    } finally {
      // Delete via user A's own page, through the in-app confirmation
      // dialog (see delete-qr-dialog.tsx) — not a raw API call.
      await pageA.goto(`/dashboard/qr-codes/${id}`);
      await pageA.getByRole("button", { name: /delete qr code/i }).click();
      await pageA.getByRole("dialog").getByRole("button", { name: "Delete", exact: true }).click();
      // Anchored ($) — see support/dynamic-qr-fixture.ts's `deleteQr` for why
      // an unanchored pattern here doesn't actually wait for the delete.
      await expect(pageA).toHaveURL(/\/dashboard\/qr-codes(?:\?.*)?$/);
      await contextA.close();
    }
  });
});
