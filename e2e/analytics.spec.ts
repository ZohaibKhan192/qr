import type { Page } from "@playwright/test";
import { analyticsAuthenticatedTest as authenticatedTest, expect } from "./support/dynamic-qr-fixture";
import { E2E_TEST_EMAIL_2, E2E_TEST_PASSWORD_2, loadE2ESupabaseConfig } from "./support/supabase-admin";

const config = loadE2ESupabaseConfig();
// The public redirect and the analytics API both live on the backend (a
// different port from the frontend Playwright serves) — see
// frontend/README.md's E2E section.
const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

async function createDynamicQr(page: Page, name: string, destinationUrl: string) {
  await page.goto("/dashboard/qr-codes/new?mode=dynamic");
  await page.getByLabel("Name").fill(name);
  await page.getByLabel("Destination URL").fill(destinationUrl);
  await page.getByRole("button", { name: /create dynamic qr code/i }).click();
  await expect(page).toHaveURL(/\/dashboard\/qr-codes\/[0-9a-f-]{36}$/i, { timeout: 10_000 });
  const shortUrl = await page.getByTestId("short-url").textContent();
  if (!shortUrl) throw new Error("Expected a short URL on the detail page");
  return { id: page.url().split("/").pop()!, shortUrl: shortUrl.trim() };
}

async function getAccessToken(email: string, password: string): Promise<string> {
  if (!config) throw new Error("No Supabase project configured");
  const res = await fetch(`${config.url}/auth/v1/token?grant_type=password`, {
    method: "POST",
    headers: { apikey: config.serviceRoleKey, "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  const body = (await res.json()) as { access_token?: string };
  if (!body.access_token) throw new Error(`Failed to sign in as ${email} for the analytics API check`);
  return body.access_token;
}

// This entire file needs the same real Supabase project + running backend
// as dynamic-qr.spec.ts, and reuses the same "serial, pre-authenticated"
// approach to avoid Supabase Auth refresh-token races — see that file's
// top-of-describe-block comment for the full mechanism, and
// support/dynamic-qr-fixture.ts for `trackQrForCleanup`. Uses
// `analyticsAuthenticatedTest` (aliased to `authenticatedTest` above), not
// the plain export dynamic-qr.spec.ts uses — that plain export resolves to
// the SAME session file as dynamic-qr.spec.ts's own serial block, and two
// different FILES' serial chains are never serialized against each OTHER,
// only internally. This file's own refresh-token chain (see
// dynamic-qr-fixture.ts's `analyticsAuthenticatedTest` doc comment) removes
// that cross-file race, the same fix dynamic-qr-customization.spec.ts
// already has via `customizationAuthenticatedTest`.
authenticatedTest.describe("Analytics", () => {
  authenticatedTest.describe.configure({ mode: "serial" });
  authenticatedTest.skip(
    !config,
    "No real Supabase project configured (NEXT_PUBLIC_SUPABASE_URL/SUPABASE_SERVICE_ROLE_KEY) — " +
      "these specs need actual credentials and a running backend, see frontend/README.md.",
  );

  authenticatedTest(
    "shows real scan counts after redirect traffic, and switching the date range updates in place without navigating",
    async ({ page, request, trackQrForCleanup }) => {
      const { id, shortUrl } = await createDynamicQr(page, `E2E Analytics ${Date.now()}`, "https://example.com");
      trackQrForCleanup(id);

      // Before any scans: the empty state must say "no scans yet", not "0".
      await expect(page.getByText(/no scans yet/i)).toBeVisible();

      // Generate real scans through the actual public redirect — the same
      // path a real QR scan takes, not a seeded database row.
      await request.get(shortUrl, { maxRedirects: 0 });
      await request.get(shortUrl, { maxRedirects: 0 });
      await request.get(shortUrl, { maxRedirects: 0 });

      await page.reload();
      await expect(page.getByTestId("stat-total-scans")).toHaveText("3", { timeout: 10_000 });
      await expect(page.getByTestId("stat-range-scans")).toHaveText("3");
      // A chart region should now be present (it isn't rendered in the
      // zero-scan empty state above).
      await expect(page.getByRole("img", { name: /scans from/i })).toBeVisible();
      await expect(page.getByText("Device")).toBeVisible();
      await expect(page.getByText("Browser")).toBeVisible();

      const urlBeforeRangeChange = page.url();
      await page.getByRole("tab", { name: /last 7 days/i }).click();
      // Client-side range switch: no navigation, same URL, data still shown.
      await expect(page.getByTestId("stat-range-scans")).toHaveText("3", { timeout: 10_000 });
      expect(page.url()).toBe(urlBeforeRangeChange);
    },
  );

  authenticatedTest("another user cannot fetch this QR's analytics", async ({ page, request, trackQrForCleanup }) => {
    const { id } = await createDynamicQr(page, `E2E Analytics Isolation ${Date.now()}`, "https://example.com");
    trackQrForCleanup(id);

    const otherUserToken = await getAccessToken(E2E_TEST_EMAIL_2, E2E_TEST_PASSWORD_2);
    const response = await request.get(`${API_URL}/v1/analytics/${id}`, {
      headers: { Authorization: `Bearer ${otherUserToken}` },
    });
    // Ownership-safe: identical to a nonexistent QR, never a 403 that would
    // confirm this QR exists to a non-owner.
    expect(response.status()).toBe(404);
  });

  // Deliberately does NOT force a narrow viewport via `setViewportSize` on
  // whichever project happens to run this file — forcing e.g. 375px onto
  // the "chromium" project (`devices["Desktop Chrome"]`, a non-mobile,
  // classic-scrollbar-reserving profile) produces a few px of false-positive
  // "overflow" purely from how Chromium re-reserves scrollbar gutter space
  // after a runtime viewport resize on a desktop-emulated context — not a
  // real layout bug (confirmed directly: `document.documentElement.
  // scrollWidth` exceeded `window.innerWidth` by exactly the scrollbar's
  // width under a forced resize, but the two matched exactly for the same
  // page under real mobile emulation). This repo's actual mobile coverage
  // convention is the dedicated `mobile-chromium` project (Pixel 7,
  // `playwright.config.ts`), which every spec already runs under — so this
  // test just needs to run unmodified there, matching every other spec.
  authenticatedTest("has no horizontal overflow", async ({ page, trackQrForCleanup }) => {
    const { id } = await createDynamicQr(page, `E2E Analytics Mobile ${Date.now()}`, "https://example.com");
    trackQrForCleanup(id);

    const hasOverflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
    expect(hasOverflow).toBe(false);
  });
});
