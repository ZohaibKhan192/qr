import { defineConfig, devices } from "@playwright/test";

// Playwright doesn't load .env files itself; the app (via `next dev`) reads
// .env.local on its own, but this config/test process needs the public vars
// too (NEXT_PUBLIC_SUPABASE_URL, used by e2e/support/supabase-admin.ts to
// know which project to hit).
try {
  process.loadEnvFile(".env.local");
} catch {
  // No .env.local (e.g. a fresh checkout) — fine, auth specs skip themselves.
}

// SUPABASE_SERVICE_ROLE_KEY deliberately is NOT loaded here via
// `process.loadEnvFile` (Sprint 7) — that would set it on this config
// process's `process.env`, which `webServer` below spawns `next dev` from
// (inheriting the parent's env), putting the service-role key back in the
// app server's own process even though it lives in a separate
// `.env.e2e.local` file. e2e/support/supabase-admin.ts reads that file
// directly instead, so the key never touches `process.env` at all here.

const PORT = 3100;
const BASE_URL = `http://localhost:${PORT}`;

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 2 : 0,
  reporter: process.env.CI ? "dot" : "list",
  use: {
    baseURL: BASE_URL,
    trace: "on-first-retry",
  },
  projects: [
    // Logs in once per E2E test account (see auth.setup.ts) and saves
    // storageState for the real projects below to reuse, instead of every
    // dynamic-qr.spec.ts test re-running the login form for the same
    // shared account — see auth.setup.ts's header comment for why.
    { name: "setup", testMatch: /auth\.setup\.ts/ },
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
      dependencies: ["setup"],
    },
    {
      name: "mobile-chromium",
      use: { ...devices["Pixel 7"] },
      dependencies: ["setup"],
    },
  ],
  webServer: {
    command: `npm run dev -- --port ${PORT}`,
    url: BASE_URL,
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
    env: {
      // Auth e2e specs need real Supabase creds via .env.local; everything
      // else (anonymous QR generation) doesn't touch Supabase at all.
      NODE_ENV: "development",
    },
  },
});
