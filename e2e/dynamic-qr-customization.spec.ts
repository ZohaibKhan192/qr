import path from "node:path";
import type { Page } from "@playwright/test";
import { test, expect, customizationAuthenticatedTest as authenticatedTest } from "./support/dynamic-qr-fixture";
import {
  E2E_TEST_EMAIL_2,
  E2E_TEST_PASSWORD_2,
  ensureE2ETestUser,
  loadE2ESupabaseConfig,
} from "./support/supabase-admin";

const config = loadE2ESupabaseConfig();
const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";
const VALID_LOGO = path.join(__dirname, "fixtures", "logo.png");

async function createDynamicQr(page: Page, name: string, destinationUrl: string) {
  await page.goto("/dashboard/qr-codes/new?mode=dynamic");
  await page.getByLabel("Name").fill(name);
  await page.getByLabel("Destination URL").fill(destinationUrl);
  await page.getByRole("button", { name: /create dynamic qr code/i }).click();
  await expect(page).toHaveURL(/\/dashboard\/qr-codes\/[0-9a-f-]{36}$/i, { timeout: 10_000 });
  return page.url().split("/").pop()!;
}

/** Password-grant sign-in against the real Supabase project, for the API-level ownership check (Flow D) — no UI/cookies involved. */
async function getAccessToken(email: string, password: string): Promise<string> {
  const tokenRes = await fetch(`${config!.url}/auth/v1/token?grant_type=password`, {
    method: "POST",
    headers: { apikey: config!.serviceRoleKey, "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  const body = (await tokenRes.json()) as { access_token?: string };
  if (!body.access_token) {
    throw new Error("Failed to sign in for the E2E ownership check.");
  }
  return body.access_token;
}

// Sprint 5: persistent dynamic QR customization + R2 asset storage. Reuses
// the exact same session/serialization strategy as dynamic-qr.spec.ts (see
// that file's header comment) — these specs share the same fixed E2E
// account and are just as exposed to Supabase's refresh-token rotation.
authenticatedTest.describe("Dynamic QR customization (Sprint 5)", () => {
  authenticatedTest.describe.configure({ mode: "serial" });
  authenticatedTest.skip(
    !config,
    "No real Supabase project configured — see e2e/dynamic-qr.spec.ts.",
  );

  authenticatedTest(
    "Flow A: customize + upload a logo -> save -> reload -> both persist",
    async ({ page, trackQrForCleanup }) => {
      const id = await createDynamicQr(page, `E2E Customize ${Date.now()}`, "https://example.com");
      trackQrForCleanup(id);

      await page.locator("#qr-fg-color").fill("#112233");
      const marginSlider = page.getByLabel("Margin");
      await marginSlider.focus();
      await marginSlider.press("ArrowRight");

      await page.locator("#qr-logo-upload").setInputFiles(VALID_LOGO);
      // Uploading to R2 happens in the background after the client-side
      // validation that produces this control; wait for it to finish
      // before saving (real network round trip, not instant).
      await expect(page.getByLabel("Logo size")).toBeVisible();
      await expect(page.getByText(/uploading/i)).toHaveCount(0, { timeout: 15_000 });

      await page.getByRole("button", { name: /save appearance/i }).click();
      await expect(page.getByText("Appearance saved.")).toBeVisible({ timeout: 10_000 });

      await page.reload();
      await expect(page.locator("#qr-fg-color")).toHaveValue("#112233");
      await expect(page.getByLabel("Logo size")).toBeVisible();
    },
  );

  authenticatedTest(
    "Flow B: changing the destination URL does not reset saved customization",
    async ({ page, trackQrForCleanup }) => {
      const id = await createDynamicQr(page, `E2E Customize+Edit ${Date.now()}`, "https://example.com");
      trackQrForCleanup(id);

      await page.locator("#qr-fg-color").fill("#445566");
      await page.getByRole("button", { name: /save appearance/i }).click();
      await expect(page.getByText("Appearance saved.")).toBeVisible({ timeout: 10_000 });

      await page.getByLabel("Destination URL").fill("https://newsite.example.com");
      await page.getByRole("button", { name: /save changes/i }).click();
      await expect(page.getByTestId("destination-url")).toHaveText("https://newsite.example.com/");

      await page.reload();
      await expect(page.locator("#qr-fg-color")).toHaveValue("#445566");
    },
  );

  authenticatedTest(
    "Flow C: disable -> reload -> enable does not reset saved customization",
    async ({ page, trackQrForCleanup }) => {
      const id = await createDynamicQr(page, `E2E Customize+Toggle ${Date.now()}`, "https://example.com");
      trackQrForCleanup(id);

      await page.locator("#qr-fg-color").fill("#778899");
      await page.getByRole("button", { name: /save appearance/i }).click();
      await expect(page.getByText("Appearance saved.")).toBeVisible({ timeout: 10_000 });

      await page.getByRole("button", { name: /disable qr code/i }).click();
      await expect(page.getByText("disabled", { exact: true })).toBeVisible();
      await page.reload();
      await expect(page.locator("#qr-fg-color")).toHaveValue("#778899");

      await page.getByRole("button", { name: /enable qr code/i }).click();
      await expect(page.getByText("active", { exact: true })).toBeVisible();
      await expect(page.locator("#qr-fg-color")).toHaveValue("#778899");
    },
  );
});

test.describe("Asset ownership (Sprint 5, Flow D)", () => {
  test.skip(!config, "No real Supabase project configured — see e2e/dynamic-qr.spec.ts.");

  test("user B cannot read or complete user A's asset", async ({ request }) => {
    await ensureE2ETestUser(config!);
    await ensureE2ETestUser(config!, E2E_TEST_EMAIL_2, E2E_TEST_PASSWORD_2);

    const tokenA = await getAccessToken("qrforge-e2e@example.com", "Qrforge-E2E-Test-Password-1!");
    const tokenB = await getAccessToken(E2E_TEST_EMAIL_2, E2E_TEST_PASSWORD_2);

    const presignRes = await request.post(`${API_URL}/v1/assets/presign`, {
      headers: { Authorization: `Bearer ${tokenA}` },
      data: { filename: "logo.png", mimeType: "image/png", sizeBytes: 2048 },
    });
    expect(presignRes.status()).toBe(201);
    const assetId = (await presignRes.json()).data.asset.id as string;

    const completeAsB = await request.post(`${API_URL}/v1/assets/${assetId}/complete`, {
      headers: { Authorization: `Bearer ${tokenB}` },
    });
    expect(completeAsB.status()).toBe(404);

    const urlAsB = await request.get(`${API_URL}/v1/assets/${assetId}/url`, {
      headers: { Authorization: `Bearer ${tokenB}` },
    });
    expect(urlAsB.status()).toBe(404);

    const deleteAsB = await request.delete(`${API_URL}/v1/assets/${assetId}`, {
      headers: { Authorization: `Bearer ${tokenB}` },
    });
    expect(deleteAsB.status()).toBe(404);

    // Cleanup as the actual owner.
    await request.delete(`${API_URL}/v1/assets/${assetId}`, { headers: { Authorization: `Bearer ${tokenA}` } });
  });

  test("an unauthenticated request to any asset endpoint is rejected", async ({ request }) => {
    const response = await request.post(`${API_URL}/v1/assets/presign`, {
      data: { filename: "x.png", mimeType: "image/png", sizeBytes: 100 },
    });
    expect(response.status()).toBe(401);
  });
});
