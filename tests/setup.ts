import { afterEach } from "vitest";
import { cleanup } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";

// Vitest doesn't auto-detect Testing Library's Jest-style globals, so
// unmount/cleanup after every test explicitly — otherwise DOM from one
// test's render() leaks into the next.
afterEach(() => {
  cleanup();
});

// Well-formed but fake public config so `src/lib/env.ts` validates without
// needing a real Supabase project or backend — Vitest doesn't load
// `.env.local` the way `next dev`/`next build` do.
process.env.NEXT_PUBLIC_APP_URL = "http://localhost:3000";
process.env.NEXT_PUBLIC_API_URL = "http://localhost:4000";
process.env.NEXT_PUBLIC_SUPABASE_URL = "https://test-project.supabase.co";
process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY = "test-publishable-key";
