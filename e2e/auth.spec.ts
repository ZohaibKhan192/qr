import { test, expect } from "@playwright/test";
import {
  E2E_TEST_EMAIL,
  E2E_TEST_PASSWORD,
  ensureE2ETestUser,
  loadE2ESupabaseConfig,
} from "./support/supabase-admin";

const config = loadE2ESupabaseConfig();

test.describe("Authentication (real Supabase project)", () => {
  test.skip(
    !config,
    "No real Supabase project configured (NEXT_PUBLIC_SUPABASE_URL/SUPABASE_SERVICE_ROLE_KEY) — " +
      "these specs need actual credentials, see frontend/README.md.",
  );

  test.beforeAll(async () => {
    if (config) {
      await ensureE2ETestUser(config);
    }
  });

  test("signup form accepts valid input and moves past the form (confirmation or session)", async ({
    page,
  }) => {
    // The public signup endpoint runs Supabase's own email validation, which
    // rejects known-unreachable domains like example.com (the pre-provisioned
    // E2E_TEST_EMAIL below uses example.com too, but only because it's
    // created through the Admin API, which skips that check).
    const uniqueEmail = `qrforge-e2e+${Date.now()}@gmail.com`;

    await page.goto("/signup");
    await page.getByLabel("Email").fill(uniqueEmail);
    await page.getByLabel("Password", { exact: true }).fill("A-Valid-Password-123!");
    await page.getByRole("button", { name: /sign up/i }).click();

    // Depending on the project's email-confirmation setting, a successful
    // signup either lands on the dashboard (session issued immediately) or
    // shows a "check your email" success card — both are valid outcomes.
    // Exact match: the card's title is "Check your email", but its
    // description also contains that phrase ("...to confirm your account
    // before signing in") — a substring match resolves to both and trips
    // Playwright's strict mode.
    const checkYourEmail = page.getByText("Check your email", { exact: true });
    const dashboardHeading = page.getByRole("heading", { name: /dashboard/i });
    // A real, environment-level condition, not a product bug: this project's
    // Supabase instance is on the free tier, which caps outbound auth emails
    // per hour. A run that hits it shows this exact alert instead of either
    // success outcome above — previously this just failed the test outright
    // (a known, previously-documented flake — see frontend/README.md's
    // Sprint 6 E2E section), indistinguishable in CI from a real regression.
    const emailRateLimited = page.getByText(/email rate limit exceeded/i);

    await expect(checkYourEmail.or(dashboardHeading).or(emailRateLimited)).toBeVisible({ timeout: 15_000 });

    test.skip(
      await emailRateLimited.isVisible(),
      "Supabase's free-tier signup email rate limit was hit for this project — not a product failure. " +
        "Re-run later, or see frontend/README.md's E2E section.",
    );

    await expect(checkYourEmail.or(dashboardHeading)).toBeVisible();
  });

  test("login -> dashboard -> real /v1/me -> logout", async ({ page }) => {
    await page.goto("/login");
    await page.getByLabel("Email").fill(E2E_TEST_EMAIL);
    await page.getByLabel("Password").fill(E2E_TEST_PASSWORD);
    await page.getByRole("button", { name: "Log in" }).click();

    await expect(page).toHaveURL(/\/dashboard$/);
    // This text only renders after a successful `GET /v1/me` call carrying
    // the verified Supabase access token — i.e. the whole chain worked.
    await expect(page.getByRole("heading", { name: /welcome back/i })).toBeVisible();

    await page.getByRole("button", { name: "Account menu" }).click();
    await page.getByRole("menuitem", { name: /log out/i }).click();

    await expect(page).toHaveURL(/\/$/);
  });

  test("dashboard redirects unauthenticated visitors to login", async ({ page }) => {
    await page.context().clearCookies();
    await page.goto("/dashboard");
    await expect(page).toHaveURL(/\/login\?next=%2Fdashboard/);
  });

  test("rejects an invalid login without leaking whether the account exists", async ({ page }) => {
    await page.goto("/login");
    await page.getByLabel("Email").fill(E2E_TEST_EMAIL);
    await page.getByLabel("Password").fill("definitely-the-wrong-password");
    await page.getByRole("button", { name: "Log in" }).click();

    await expect(page.getByText(/invalid email or password/i)).toBeVisible();
    await expect(page).toHaveURL(/\/login$/);
  });
});
