# QRForge Frontend

Next.js (App Router) frontend for QRForge — free static/logo QR generation, plus the account-based dashboard for dynamic QR management. This is the presentation/UX layer only: it owns pages, forms, and API consumption. It never touches the database directly or holds a backend/R2 secret.

```text
Next.js frontend -> Fastify backend -> Supabase (Postgres + Auth) -> Cloudflare R2
```

This document covers through Sprint 8: frontend foundation (Sprint 2 — marketing homepage, Supabase Auth UI, dashboard shell, `/v1/me` integration), a real client-side static/logo QR engine and E2E coverage (Sprint 3), dynamic QR management (Sprint 4), the free-plan usage limit UI + E2E hardening (Sprint 4.1), E2E session-isolation/logout-scope fixes plus live migration verification (Sprint 4.2), persistent dynamic QR customization + R2 logo uploads (Sprint 5), dashboard/QR-management UX productization (Sprint 6 — see **Dashboard & QR management UX (Sprint 6)** below), Sprint 7.1 E2E-environment hardening (moving the Playwright service-role key out of `.env.local`, see the env var table below), and date-range-scoped advanced analytics (Sprint 8 — see **Advanced analytics UI (Sprint 8)** below). Billing is still out of scope — see `docs/shared/02_PRODUCT_ROADMAP.md`.

## Requirements

- Node.js >= 20.9 (Next.js 16 minimum)
- npm
- A Supabase project (for anything beyond static pages)
- The QRForge backend running locally (Sprint 1) for `/v1/me` integration

## Installation

```bash
npm install
cp .env.example .env.local
# fill in .env.local with your Supabase project's values
```

> `npm install` may need `--legacy-peer-deps` on a clean install — the `shadcn` CLI's own dev-tooling peer chain (an optional Babel 8 peer from `@vitejs/plugin-react`'s Rolldown integration) conflicts with `@babel/core@7`, which the rest of this project actually uses. It's a peer-metadata mismatch between two dev-only tools, not a real incompatibility; the committed lockfile already reflects the resolved versions, so a plain `npm install` against it works.

## Environment variables

All env access goes through `src/lib/env.ts`, which validates every value with Zod. Each variable is referenced by its literal name (not looped/spread) so Next.js can statically inline `NEXT_PUBLIC_*` values into the browser bundle.

| Variable | Notes |
| --- | --- |
| `NEXT_PUBLIC_APP_URL` | This app's own origin. Used for absolute auth-redirect URLs (email confirmation, password reset) and metadata. |
| `NEXT_PUBLIC_API_URL` | The QRForge backend's base URL. Every `/v1/*` call goes here — never a user-supplied base URL. |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL. |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Supabase anon/publishable key — safe for the browser. |

Only `NEXT_PUBLIC_`-prefixed variables belong in this app. `SUPABASE_SERVICE_ROLE_KEY` and any R2 credential must never appear here — those are backend-only.

`SUPABASE_SERVICE_ROLE_KEY` (no `NEXT_PUBLIC_` prefix) is the one exception, and it's not read by the app at all — it's optional, and used only by `e2e/support/supabase-admin.ts` (the Playwright auth specs) via the Supabase Admin API, to provision a pre-confirmed test user without needing to click a real confirmation email. Leave it unset to skip those specs.

## Local development

```bash
npm run dev
```

## Tests

```bash
npm test        # single run
npm run test:watch
```

Uses Vitest + React Testing Library (jsdom), per Next's own [Vitest guide](https://nextjs.org/docs/app/guides/testing/vitest). Per that guide, Vitest doesn't support rendering `async` Server Components — this project's dashboard pages, layouts, and Server Actions are async Server Components/Actions, so they're intentionally **not** unit-rendered here. Instead the suite covers:

- Zod schema validation (`schemas/auth.schemas.ts`, `schemas/profile.schemas.ts`) — every login/signup/reset/profile validation rule.
- The API client (`lib/api/client.ts`, `lib/api/errors.ts`) — success parsing, backend error normalization, a 401 → "session expired" friendly message, and confirming raw 5xx internals never reach `userMessage`.
- Route protection logic (`constants/routes.ts`) — the same matcher `proxy.ts` uses.
- The `QRTypeSelector` client component — renders all 9 types, keyboard/URL-state selection.

### E2E (Playwright)

```bash
npm run test:e2e
```

Config: `playwright.config.ts`. Runs Chromium + a mobile viewport (Pixel 7), starting `next dev` on port 3100 automatically.

- `e2e/anonymous-static-qr.spec.ts` / `e2e/anonymous-logo-qr.spec.ts` — the actual anonymous QR flows (no Supabase involved at all): home → create → generate → download; URL/Wi-Fi/vCard/location content; a `javascript:` URL rejected with a real inline error; logo upload/validation/removal. These always run.
- `e2e/auth.spec.ts` — signup, login → dashboard → real `GET /v1/me` → logout, unauthenticated redirect, and invalid-login handling, against a **real Supabase project** (the backend must also be running locally for the `/v1/me` calls to succeed). Provisions a pre-confirmed test user via the Admin API (see above) rather than depending on a real inbox. **Skips itself automatically** with a clear reason when `NEXT_PUBLIC_SUPABASE_URL`/`SUPABASE_SERVICE_ROLE_KEY` aren't configured.
- `e2e/dynamic-qr.spec.ts` — the anonymous auth gate (no silent no-op), create → detail page shows the QR/short URL, editing the destination, the redirect actually following the *current* destination after an edit, disable/enable, an unknown short code 404ing, and real cross-user ownership isolation (two separate accounts, two browser contexts). Same real-Supabase-project + running-backend requirement and auto-skip as `auth.spec.ts`.
- `e2e/dynamic-qr-customization.spec.ts` (Sprint 5) — customize + upload a logo → save → reload → both persist (Flow A); editing the destination afterward doesn't reset the saved customization (Flow B); disable → reload → enable doesn't reset it either (Flow C); and, at the API level (no UI), a second account can't read/complete/delete the first account's asset (Flow D, IDOR). Same skip condition as the specs above. **Flow A's logo-persistence assertion needs real R2 credentials** — see "Sprint 5 live verification" below.
- `e2e/analytics.spec.ts` (Sprint 8) — real scans generated through the actual public redirect (not seeded rows) show up on the QR detail page; the date-range tabs re-fetch and update in place without navigating; a second account can't fetch the first account's analytics via the API; no horizontal overflow under real mobile-device emulation. Same skip condition as the specs above.

`ensureE2ETestUser` (both specs' fixture) only ever sets a user's password at the moment of first creation — never on later verification, even though Playwright's `fullyParallel` mode calls it once per worker. Calling the Admin API's `updateUserById({ password })` on an *already-existing* user revokes that user's live sessions on Supabase's side (even when the new value is identical to the old one), which was previously causing intermittent 401s mid-test when one worker's "just make sure the password is right" call invalidated another worker's already-logged-in session. If you see a flaky "Your session has expired" failure in these specs again, that class of bug is the first thing to suspect.

**Login-form reuse (Sprint 4.1, revised Sprint 4.2)**: `e2e/auth.setup.ts` runs as its own Playwright project (`setup`, a `dependencies` of the `chromium`/`mobile-chromium` projects — see `playwright.config.ts`) and logs in each fixed E2E account through the real login form, saving Playwright's `storageState`. `dynamic-qr.spec.ts`'s authenticated tests reuse that state instead of each independently re-running the login form — cutting Supabase Auth login load from ~5 real logins per run to a handful of one-time setup logins. `auth.spec.ts` is untouched: it's the spec that tests the login form itself, so it keeps doing real UI logins.

Getting this fully reliable under real parallel execution took two more rounds (Sprint 4.2), both found by actually running the full suite live against a real Supabase project repeatedly, not assumed:

1. **One session file per (user, Playwright *project*) pair, not just per user.** `chromium` and `mobile-chromium` run as separate, concurrently-executing projects. Supabase rotates the refresh token on every successful refresh, and `src/proxy.ts` refreshes the session on every navigation — if both projects' tests loaded the *same* saved session, whichever project's request refreshed first silently invalidated the other's refresh token mid-run ("Your session has expired"). `e2e/support/auth-storage-state.ts` now saves a distinct file per `(user, project)`; `e2e/support/dynamic-qr-fixture.ts` exports a second `authenticatedTest` that overrides the built-in `storageState` fixture to resolve to the *current* worker's project name. `dynamic-qr.spec.ts`'s authenticated describe block also runs in `mode: "serial"`, so even tests sharing one project's session never refresh concurrently against each other. Reproduced directly before fixing: this file passed 9/9 under `--workers=1` and failed on every session-sharing test at the default worker count.
2. **`auth.spec.ts`'s own logout test was invalidating every other session for the same account.** `supabase-js`'s `auth.signOut()` defaults to `{ scope: "global" }` — signing the user out of *every* session, not just the current one. `frontend/src/app/(auth)/actions.ts`'s `logout()` called it with no scope override, so whenever that test's logout step ran, it silently killed the sessions `dynamic-qr.spec.ts` had saved for that account too, regardless of the per-project isolation above. Fixed by passing `{ scope: "local" }` — this is also a real product fix, not just a test one: a plain "Log out" button on one device shouldn't end an unrelated session elsewhere.

`e2e/support/auth-storage-state.ts` also writes empty placeholder state files when no real Supabase project is configured, so `authenticatedTest`'s `storageState` fixture never points at a missing file even when the whole suite is about to skip itself.

**QR cleanup (Sprint 4.1)**: this sprint added a 10-active-dynamic-QR-per-user limit, and `dynamic-qr.spec.ts` reuses the *same* fixed, never-recreated Supabase account across every local/CI run forever. Without cleanup, every run would leave its created QR codes behind, permanently exceeding the limit after only two or three runs and turning every future "create" test into a guaranteed (not intermittent) failure. `e2e/support/dynamic-qr-fixture.ts` provides a `trackQrForCleanup(id)` fixture — call it right after creating a QR in a test, and its teardown deletes that QR through the real delete-button UI once the test finishes, pass or fail. This is best-effort, not airtight — an abnormally interrupted run (killed mid-test, a worker crash) can still skip a fixture's teardown; Sprint 4.2 found 19 QRs that had accumulated on the shared account entirely from *before* this fixture existed (nothing to do with a bug in it) and cleared them manually. If `dynamic-qr.spec.ts`'s create tests start failing with `DYNAMIC_QR_LIMIT_REACHED`/a "limit reached" card instead of the expected UI, check `GET /v1/usage` for the shared account before assuming a regression.

## Type checking & linting

```bash
npm run typecheck
npm run lint
```

## Building

```bash
npm run build   # next build (Turbopack, on by default in Next 16)
npm start       # runs the production build
```

`npm run build` requires the env vars above to be present (Next inlines `NEXT_PUBLIC_*` at build time) — same as a real deployment would.

## Authentication architecture

- **Supabase Auth** is the identity provider; the frontend never implements its own JWT signing/verification.
- Three Supabase clients, matching `@supabase/ssr`'s current guidance:
  - `lib/supabase/browser.ts` — Client Components.
  - `lib/supabase/server.ts` — Server Components, Server Actions, Route Handlers (cookie-backed via `next/headers`).
  - `lib/supabase/middleware.ts` — used by `src/proxy.ts`.
- **`src/proxy.ts`** (Next.js 16 renamed `middleware.ts` → `proxy.ts`; behavior is unchanged) refreshes the session on every navigation and does an *optimistic* redirect: unauthenticated visitors to `/dashboard/*` → `/login`, authenticated visitors to `/login`/`/signup`/`/forgot-password` → `/dashboard`. This is a fast-path UX check only.
- **`lib/auth/dal.ts`** is the actual Data Access Layer (per Next's own [authentication guide](https://nextjs.org/docs/app/guides/authentication)): `getSession()`/`requireSession()` verify the token via `supabase.auth.getClaims()` — asymmetric JWT verification, not a local unverified decode — and are what the dashboard layout and every protected page call. The backend independently re-verifies the same token on every API call; the frontend's checks are UX, not the security boundary.
- Sign-up confirmation and password-reset emails land on **`app/auth/callback/route.ts`**, which exchanges the PKCE `code` for a session and routes to `/reset-password` (recovery) or the dashboard.
- The Supabase access token is forwarded to the backend as `Authorization: Bearer <token>`; a client-supplied user ID is never sent or trusted (see `docs/backend/09_SECURITY_PRIVACY_ABUSE.md`).
- `logout()` (`app/(auth)/actions.ts`) signs out with `{ scope: "local" }` (Sprint 4.2) — deliberately *not* `supabase-js`'s default `"global"` scope, which would end every session for that account on every device, not just this one.

## API integration

`lib/api/client.ts` is the single place that calls the backend. It normalizes every failure into either `ApiError` (a `{ code, message, status, requestId }` from the backend's `{ error: { code, message } } ` envelope) or `NetworkError` (the request never got a response) — components never parse the raw envelope or handle a bare `fetch` rejection themselves. `ApiError.userMessage` maps status codes to a message safe to show a user (e.g. 401 → "Your session has expired…") without leaking backend internals.

`GET /v1/me` / `PATCH /v1/me` are wired up end-to-end: the dashboard layout and pages fetch the profile (memoized per request with React's `cache()` so a layout + page pair only hits the backend once), and Settings' `PATCH` goes through a Server Action that re-validates with the same shape as the backend's Zod schema before sending anything.

`lib/api/qr-codes.ts` wires up the full dynamic-QR surface the same way: create/list/get/update/delete/analytics, all through `apiFetch` with the caller's access token. Creation carries an `Idempotency-Key` header — `components/qr/dynamic-qr-create-form.tsx` generates one `crypto.randomUUID()` per form mount (not per click) and resubmits it as a hidden field, so a double-click or browser retry of the same in-flight submission can never create two QR codes (the backend enforces the actual guarantee; this is just making sure retries present the same key).

`lib/api/usage.ts` wraps `GET /v1/usage` (Sprint 4.1). `/dashboard/qr-codes/new` and `/dashboard/qr-codes` both fetch it server-side; a failure degrades to "usage unknown" (`.catch(() => null)`) rather than an error page — this is a UX pre-check only, never the actual enforcement (the backend's DB trigger is), so it's safe to skip when unavailable.

## UI

- **Marketing**: homepage (hero, static/logo/dynamic explainer, use cases, trust section, FAQ) and the public `/create` QR-creation entry point — reachable with **no account**, per the product's no-signup-wall rule for static QR.
- **Auth**: `/login`, `/signup`, `/forgot-password`, `/reset-password`, all Server Actions + `useActionState`, with field-level validation errors, loading states, and generic (non-enumerating) messaging on password reset.
- **Dashboard**: sidebar + responsive drawer, dashboard home (welcome, quick actions, real recent-QR-codes list), `/dashboard/qr-codes` (real listing from the backend), `/dashboard/qr-codes/new`, `/dashboard/qr-codes/[id]` (detail: preview/customization/download, edit destination, enable/disable, delete, scan analytics), `/dashboard/settings` (profile editing via `/v1/me`).
- **QR creation** (`components/qr/`): `QRTypeSelector` (all 9 V1 types, static mode only), `QRModeTabs` (static/dynamic switcher — just the tabs; what happens on Dynamic is owned by the caller), `QRCodeForm` (typed fields per content type), `CustomizationPanel` (colors, dot/eye style, margin, error correction, logo), `QRPreview` (live render + PNG/SVG download + clipboard copy where supported). Generation is real — see **QR engine** below.
- **Dynamic QR**: anonymous visitors selecting the Dynamic tab see `DynamicQrAuthGate` — a clear explanation plus both "Sign in" (carrying `?next=` back to the create page) and "Create account", never a silent no-op. Authenticated, `DynamicQrCreateForm` collects a name + destination URL (dynamic only supports the URL type this sprint) and creates the resource via a Server Action, redirecting to `/dashboard/qr-codes/[id]` on success — that detail page is where `QRPreview`/`CustomizationPanel` get reused for a dynamic QR (its payload is the resolved redirect URL, not something typed live, so there's nothing to preview until the backend has actually created it). **As of Sprint 5, styling there is persisted** (colors/pattern/margin/error-correction/logo saved via `PATCH /v1/qr-codes/:id/customization`, reloaded from `GET /v1/qr-codes/:id` on every visit) — see **Persistent dynamic QR customization & asset uploads (Sprint 5)** below. Editing the destination, disabling/enabling, and deleting the QR never touch the saved customization.
- **Usage limit (Sprint 4.1)**: `QRCreator` accepts an optional `usage` prop (fetched server-side on `/dashboard/qr-codes/new`) and, for the authenticated-dynamic branch only, shows "Dynamic QR codes: X / Y used" above the form. At the limit, `DynamicQrCreateForm` is replaced entirely by `DynamicQrLimitReached` — a clear explanation and a link to `/dashboard/qr-codes` to free up a slot, never a fake "upgrade" button (there's no paid plan to upgrade to yet) and never a silent failure to create. `/dashboard/qr-codes` also shows the same "X / Y used" line near its header. If the limit is hit anyway (a stale count, or a concurrent tab), the create Server Action's existing `ApiError` handling already surfaces the backend's `DYNAMIC_QR_LIMIT_REACHED` message as-is — no separate error path was needed.
- Built on Tailwind v4 + shadcn/ui (`base-nova` preset, Base UI primitives). Dark mode is wired via `next-themes` (`class` strategy, follows system preference) with no manual toggle — kept minimal per the UI spec rather than adding a feature nothing asked for yet.

## QR engine

Static (and free logo) QR generation is entirely client-side — no backend request, no database row, no analytics, for anonymous use. This is a deliberate architecture choice (see `docs/shared/01_PRD.md` and the Sprint 3 brief): it keeps the free product actually free to operate, and keeps QR *content* (a Wi-Fi password, a phone number, plain text) off our servers by default.

**Library**: [`qr-code-styling`](https://qr-code-styling.com) `^1.9.2` (wraps `qrcode-generator` — encoding, version selection, masking, and error correction are the library's problem, not ours). Chosen over plain `qrcode`/`qrcode.react` because it natively supports everything the customization spec asked for in one API: dot/corner styling, a logo image with size/background control, and PNG/SVG/JPEG/WebP export — without us hand-rolling logo compositing on a canvas. Loaded via dynamic `import()` inside `hooks/use-qr-code.ts` (browser-only; it touches `document`/canvas at construction, so it must never run during SSR).

- **Payload layer** (`lib/qr/payloads/*.ts`, dispatched by `lib/qr/build-payload.ts`) — one pure, typed builder per QR type. Components never build a payload string themselves. This is also the actual security boundary for URLs: only `http:`/`https:` are ever encoded, `javascript:`/`data:`/`vbscript:`/anything else is rejected here regardless of what the form validated. WiFi/vCard payloads escape their format's special characters; email/SMS/WhatsApp payloads percent-encode; phone/SMS/WhatsApp never invent a country code.
- **Capacity errors** — `qr-code-styling`'s `update()` synchronously throws when content exceeds the QR's capacity at the chosen error-correction level; `hooks/use-qr-code.ts` catches that and shows a specific, actionable message (shorten the content / lower error correction / drop the logo), never a generic "something went wrong."
- **Logo safety** (`lib/qr/logo-safety.ts`) — adding a logo automatically raises error correction to at least `Q` if it's lower, and the logo-size slider is hard-clamped to 10–30% of the QR regardless of what a raw input value says. Both are enforced at the point the render options are built, not just in the UI control.
- **Logo file handling** (`lib/qr/logo-validation.ts`) — PNG/JPEG/WebP only (SVG is rejected outright, not sanitized — we haven't done that work); MIME type, file size (5 MB), and an actual decode attempt (a `.png`-named non-image fails validation, not just a MIME-sniff check); the file becomes an `URL.createObjectURL()` reference held in memory and revoked on replace/remove — **it is never uploaded anywhere.**
- **Downloads** use the library's own `download({ name, extension })` (`qrforge-<type>-<date>.png`/`.svg`), generated from the in-browser canvas/SVG — no server storage involved. Clipboard copy uses `getRawData("png")` + the Clipboard API and only appears when the browser actually supports it (feature-detected, not just try/catch-and-hope).
- **Validated for real decodability**, not just "the SVG rendered": `tests/qr/decode-helper.ts` encodes every payload with an independent encoder (`qrcode`, pure JS) and decodes it back with a real QR reader (`jsqr`), asserting the round trip reproduces the exact input. See `tests/qr/payloads.test.ts`.

## Persistent dynamic QR customization & asset uploads (Sprint 5)

See `docs/frontend/05_FRONTEND_IMPLEMENTATION.md`'s matching section for the full architectural account (why this is the one place a Client Component calls the backend directly instead of through a Server Action, and how static vs dynamic customization stay separate). Summary:

- `components/qr/dynamic-qr-preview-panel.tsx`'s `DynamicQrCustomizer` replaces the old unsaved dynamic preview panel. It loads the QR's saved customization (`lib/qr/customization.ts`'s `fromApiCustomization`), lets the user edit it with the same `CustomizationPanel`/`QRPreview` static QR uses, and saves it back with an explicit "Save appearance" button.
- Uploading a logo (`lib/api/assets.ts`'s `uploadLogoAsset`) presigns, PUTs directly to R2, and confirms completion before the asset can be associated — never treated as done just because the browser's PUT resolved.
- `types/api.ts` gained `QrCustomization`/`Asset`/`PresignedUpload`; `lib/api/qr-codes.ts` gained `updateQrCustomization`; `lib/api/assets.ts` is new (`presignAsset`, `uploadToPresignedUrl`, `completeAsset`, `deleteAsset`, `uploadLogoAsset`).
- New tests: `tests/assets-api.test.ts` (the asset API client, mocked `fetch`), `tests/qr/customization-mapping.test.ts` (the API ↔ renderer mapping functions, pure unit tests). A full DOM-mounted component test for `DynamicQrCustomizer` was deliberately **not** added — this codebase has no precedent for rendering `QRPreview`/`useQrCode` under jsdom (it dynamically imports `qr-code-styling`, which needs a real canvas), so that coverage lives in Playwright instead (see the E2E bullet above), matching how the existing static-QR logo flow is already tested.

## Dashboard & QR management UX (Sprint 6)

Sprint 6 is a productization pass over the authenticated dashboard/QR-management experience — not a new feature surface. No billing, teams, folders, bulk generation, or new database tables. The one backend change was extending `GET /v1/usage` with account-wide totals (see `backend/README.md`'s Sprint 6 section) so the dashboard never fans out one analytics request per QR.

- **Dashboard** (`app/(dashboard)/dashboard/page.tsx`): real summary cards (active/total dynamic QRs, total scans, plan) from `GET /v1/usage` — no invented metrics; the card row simply doesn't render if usage is unavailable. The two old "quick action" cards (Create QR / Account settings) were dropped as duplicates of the header CTA and the nav sidebar. The empty state now explains what a dynamic QR is *for* (editable destination + analytics) rather than just "you have none yet," and keeps static QR discoverable (`/create`) alongside the dynamic CTA.
- **QR list** (`components/qr/qr-code-list.tsx`, a Client Component the server page hands its already-fetched data to): client-side search (name/destination/short code), status filter tabs, newest/oldest sort — all in-memory, no new endpoint, appropriate for a free-plan-bounded dataset. Each row now shows the destination URL (truncated, full value in `title`) and a per-row actions menu (`qr-code-row-actions.tsx`: copy link, open link, delete) so common actions don't require opening the detail page. Status is never color-only (`qr-status-badge.tsx`: icon + the literal `active`/`disabled` text several Playwright specs assert on).
- **QR detail**: copy/open-public-URL controls next to the short URL (`copy-url-button.tsx`); a `finally`-safe delete confirmation dialog (`delete-qr-dialog.tsx`, replacing `window.confirm`) built on the existing `Dialog` primitive — keyboard-manageable, focus-trapped, and explicit about what's deleted (the QR, its saved appearance, its analytics) versus what isn't claimed (nothing about R2 asset cleanup, which is genuinely best-effort — see backend README); reusable both from the detail page's "Danger zone" and the list's row menu (in the latter case, fully controlled `open`/`onOpenChange` rather than its own `DialogTrigger`, since a dialog can't be a menu item's trigger without fighting the menu's close-on-select behavior). Enable/disable and delete now toast on success/failure (`sonner`) instead of relying solely on inline text. A zero-scan QR now says "No scans yet" instead of just "0" with no context, and a non-zero one gets a simple last-14-days bar chart (`scans-over-time.tsx`, built per the project's `dataviz` skill guidance: single series, no legend needed, reuses the existing `primary` token rather than introducing a new palette) below the total.
- **Unsaved changes** (`dynamic-qr-preview-panel.tsx`): `DynamicQrCustomizer` now tracks an explicit `isDirty` (current customization vs. the last server-confirmed snapshot) instead of just "was it ever saved." The Save button disables when there's nothing to save, an "Unsaved changes" label plus a "Discard" button appear when there is, and Discard resets the live editor back to the last-saved snapshot (revoking any pending logo object URL) rather than leaving a half-edited state with no way back.
- **Loading/error states**: every dashboard route (`/dashboard`, `/dashboard/qr-codes`, `/dashboard/qr-codes/[id]`) now has a `loading.tsx` skeleton matching its real layout and an `error.tsx` with a Retry button (`components/dashboard/route-error.tsx`, shared across all three) — never a raw stack trace. This also meant *removing* a `.catch(() => [])`/`.catch(() => null)` around each page's primary data fetch (listing QR codes, in particular): before Sprint 6, a real backend failure there was indistinguishable from "you have zero QR codes," which is exactly the kind of silent-failure the brief called out. Best-effort secondary data (usage for the summary cards, analytics on the detail page) still degrades gracefully rather than taking down the page — that distinction (primary data vs. nice-to-have) is deliberate, not an oversight.
- **Settings**: a small "Plan & usage" card (Free plan, active dynamic QR count) — reads the same `GET /v1/usage` the dashboard does, no new endpoint.
- **Accessibility**: the delete dialog fixes the biggest gap (`window.confirm` has no focus trap and reads awkwardly to a screen reader); icon-only buttons (the row actions trigger, the topbar nav toggle) all carry `aria-label`; status is never color-only (see above).
- **What Sprint 6 deliberately didn't add**: pagination (the list is realistically small — free-plan-bounded active QRs plus whatever disabled history exists — see `docs/shared/02_PRODUCT_ROADMAP.md`'s "no pagination prematurely" note), a "most scans" sort (would need a per-row scan count from the list endpoint, which doesn't exist and wasn't worth a backend change for this), URL-synced search/filter state (local component state was simpler and just as usable at this scale), and a QR "duplicate" action (out of scope per the brief).

## Advanced analytics UI (Sprint 8)

Upgrades the QR detail page's old "total scans + last-14-days bar + one-line breakdown" block into a real analytics dashboard, and adds a lightweight account-wide trend to the dashboard home page — see `backend/README.md`'s "Advanced analytics (Sprint 8)" section for the API/database side this builds on.

- **`QrAnalyticsDashboard`** (`components/qr/qr-analytics-dashboard.tsx`, Client Component) replaces the old inline analytics block on `/dashboard/qr-codes/[id]`. Owns the selected date-range preset (7/30/90 days, `Tabs`), the currently-displayed analytics, and an in-flight/error state. Switching the range calls a new Server Action (`analytics-actions.ts`'s `fetchQrCodeAnalytics`) rather than navigating — the access token stays server-side (matches this app's normal read pattern; browser-direct backend calls remain the deliberate exception for customization/asset uploads only). A monotonic request-id ref discards a slower, now-stale response if the user changes the range again before it lands, so a fast "7 days" click followed by a slow "90 days" click can never have the 7-day response overwrite the 90-day one arriving later.
- **Three distinct empty states**, not one: a QR that's never been scanned (`totalScans === 0`) says "No scans yet"; a QR with history but nothing in the selected range (`rangeScans === 0` but `totalScans > 0`) says "No scans in this date range" instead — the lifetime total stays visible either way so the second case is never confused with the first.
- **`AnalyticsTimeseriesChart`** (`components/qr/analytics-timeseries-chart.tsx`, replaces the old `scans-over-time.tsx`) extends the same hand-rolled CSS-bar approach from Sprint 6 (no new charting dependency) to a variable-length range (7–90 points): total scans as a light bar with a darker inner bar for unique scans layered on the same baseline (unique can never exceed total, so the darker portion always reads as "the unique share"), horizontally scrollable at a fixed minimum bar width rather than shrinking bars until they're unreadable on mobile, and the same visually-hidden data-table-for-screen-readers pattern the original component established.
- **`AnalyticsBreakdown`** (`components/qr/analytics-breakdown.tsx`) replaces the old single-line comma-joined `BreakdownRow` for Device/Browser/OS with a real accessible list — label, count, and percentage as text on every row, a proportional bar as an `aria-hidden` enhancement, never color-only.
- **Terminology**: "Unique scans," never "unique visitors" — the info line under the summary cards explains why (the underlying fingerprint rotates daily for privacy; see `backend/README.md`). Previous-period comparison shows "New" (not `+Infinity%`) when the previous period had zero scans, and "No change" (not `0%`) is still a real, meaningful answer when both periods are zero.
- **`AccountTrend`** (`components/dashboard/account-trend.tsx`) adds one small card to the dashboard home page — the same `AnalyticsTimeseriesChart` component, fed by a new `GET /v1/analytics/account` call (`lib/api/analytics.ts`), showing the last 30 days across every owned dynamic QR. Deliberately only a trend, not a second full dashboard: device/browser/OS breakdowns and range controls stay on each QR's own detail page, per the brief's "dashboard = high-level + lightweight trend, QR detail = deep analytics" split. Renders nothing if there's no usable data yet (fetch failure or zero scans in the range) rather than an empty chart.
- **Types/API client**: `types/api.ts` replaced the old flat `QrAnalytics` (`{ totalScans, scansByDay, byDeviceType, byBrowser, byOperatingSystem, byCountry }`) with `QrCodeAnalytics`/`AccountAnalytics` matching the new nested `{ range, summary, timeseries, devices, browsers, operatingSystems }` shape — a deliberate breaking response-shape change with only one consumer (this repo's own frontend, updated in the same change), not a versioned public API. `lib/api/qr-codes.ts`'s `getQrAnalytics` gained an optional `range` parameter (query-string `from`/`to`); `lib/api/analytics.ts` is new (`getAccountAnalytics`).
- **What Sprint 8 deliberately didn't add**: a custom date-range picker (no `Calendar`/`Popover`/date-picker component existed in this design system yet; three presets cover the brief's actual requirement without adding a new dependency), CSV export (evaluated and deferred — no clear demand yet for a free-plan-bounded dataset this small), and geographic breakdowns (the backend doesn't return one — see `backend/README.md`).

## Security notes

- No backend or R2 secret exists anywhere in this repository; only `NEXT_PUBLIC_*` values are present, and `src/lib/env.ts` is the sole place they're read.
- The backend URL is fixed to `NEXT_PUBLIC_API_URL` — never accepted from user input.
- Identity comes from the verified Supabase session only; no `user_id`/`role`/`plan` is ever read from or trusted in client state.
- `middleware`/`proxy` protection is explicitly documented as optimistic-only; every protected page also calls the DAL, and the backend is the actual authorization boundary.
- Password reset always returns the same message regardless of whether the email has an account (`app/(auth)/actions.ts`), avoiding user enumeration.
- Anonymous static/logo QR generation never calls the backend: QR content (URLs, Wi-Fi passwords, contact details, SMS text) and uploaded logo images stay in the browser. Only `http:`/`https:` URLs are ever encoded into a URL QR — see **QR engine** above.

## Deployment notes

Deployment-agnostic by design (no provider-specific APIs). Point `NEXT_PUBLIC_API_URL` at the deployed backend and `NEXT_PUBLIC_APP_URL` at this app's own public origin (needed for correct Supabase email-redirect links). See `docs/infrastructure/11_INFRASTRUCTURE_DEPLOYMENT.md` for the current hosting decision.

## Sprint 5 live verification

Run against a locally-built backend pointed at the real, linked Supabase project (throwaway QR codes cleaned up afterward via the real UI/API — nothing left behind), via `frontend/e2e/dynamic-qr-customization.spec.ts`:

- **Flow B** (destination edit preserves customization) and **Flow C** (disable/enable preserves customization): passed against the live app/database.
- **Flow D** (asset ownership/IDOR, API-level): passed against the live app/database — a second account's `complete`/`get-url`/`delete` requests against the first account's asset each returned a real `404`.
- **Flow A** (customize + upload a logo → save → reload → both persist): the color/pattern-persistence half passed against the live app/database. **The logo-upload half did not** — this environment's R2 credentials are still placeholders (confirmed directly: a real `S3Client` `HeadBucketCommand` against them fails with a TLS handshake error, not a permissions error), so the browser's direct PUT to the presigned URL fails, and the app correctly detects that and reverts the optimistic preview rather than pretending it succeeded. See `backend/README.md`'s "Sprint 5 live verification" section for the full account and what's needed to complete it (real R2 credentials, then `npm run r2:configure-cors`, then re-run this spec — no code changes expected to be needed).

## Sprint 6 live verification

This environment's R2 credentials are real as of this sprint (see `backend/README.md`'s Sprint 6 section) — **Flow A now passes in full**, logo half included, the first real end-to-end R2 upload this project has verified. Getting there also surfaced and fixed a real local-environment gap: the customization save (a browser-direct call, not a Server Action) was silently failing CORS because `CORS_ORIGINS` didn't include Playwright's fixed dev port, `3100` — see `backend/README.md` for the full account. That fix, not any frontend code change, is what unblocked Flow A/B/C.

Full suite result after the fix, run at reduced Playwright worker concurrency (`--workers=2`; the shared E2E account's 10-active-QR limit and `fullyParallel: true` don't mix well above that on this machine — a pre-existing test-architecture ceiling, not new to Sprint 6, worth revisiting in a future sprint): **46/50 passed.** The 4 failures are two known, pre-existing, non-Sprint-6 issues, each hitting both the `chromium` and `mobile-chromium` projects:

1. **`auth.spec.ts`'s signup test** — Supabase's free-tier email rate limit (`alert: email rate limit exceeded`, visible directly in the page). This is the same class of issue this project's docs have flagged before; unrelated to any Sprint 6 change (this spec's code wasn't touched).
2. **`dynamic-qr.spec.ts`'s cross-user ownership test** — a real Next.js 16.3.5 status-code bug (200 instead of 404 for a `notFound()` in this nested route), not a data leak — see `backend/README.md`'s Sprint 6 section and the inline comment at that assertion for the full investigation (reproduced with this sprint's own new files removed, and in a production build, to confirm it predates this sprint).

Two accompanying fixes worth calling out even though neither changes product behavior: the ownership test's own cleanup now runs in a `finally` (a failed assertion used to skip it, silently leaking a QR onto the shared account every time — this is exactly how a past sprint's 19-QR debris happened), and the delete confirmation's move off `window.confirm` required updating both `e2e/support/dynamic-qr-fixture.ts`'s shared cleanup helper and that same ownership test to drive the new in-app dialog.

## Sprint 8 live verification

Run against a locally-running build of the backend pointed at the real, linked Supabase project (see `backend/README.md`'s Sprint 8 live-verification section for the shared database/API-level detail — this section covers the frontend-specific parts).

**Unit/component tests**: 136/136 passed, including 6 new files — `analytics-api.test.ts` (the new account-analytics client), two new assertions in `qr-codes-api.test.ts` (the extended `getQrAnalytics` signature), `analytics-breakdown.test.tsx`, `analytics-timeseries-chart.test.tsx`, and `qr-analytics-dashboard.test.tsx` (populated/loading/error/both empty-state variants, and a real range-change round trip against a mocked Server Action). `npm run typecheck`, `npm run lint`, and `npm run build` (Turbopack) all passed clean.

**E2E (`e2e/analytics.spec.ts`), against the real project**: real scans generated by hitting the actual public redirect (`request.get(shortUrl)`, not a seeded database row) showed up correctly after a reload; the "No scans yet" empty state was confirmed before any scan existed; clicking the "Last 7 days" tab re-fetched and updated the displayed numbers with `page.url()` unchanged (confirming the client-side, no-navigation refetch); a second account's direct API request for the first account's analytics returned a real `404`; the QR detail page had zero horizontal overflow (`document.documentElement.scrollWidth === window.innerWidth`, exactly) under the real `mobile-chromium` (Pixel 7) project.

**A real (Playwright-methodology-only, not product) issue found and fixed**: an earlier version of the mobile-overflow test called `page.setViewportSize({ width: 375, ... })` inside a test running under the desktop-emulated `chromium` project. That produced a consistent few-pixel false-positive "overflow" — confirmed directly, by walking the DOM to find the actual widest element, that no component was actually too wide; the discrepancy was exactly the width of a scrollbar gutter that Chromium reserves differently after a *runtime* viewport resize on a non-mobile-emulated context than it does for a context created at that size from the start (or for a genuinely mobile-emulated one). The fix was to stop overriding the viewport and let the test run unmodified under the `mobile-chromium` project instead — this repo's own established convention for real mobile-width coverage (`playwright.config.ts`'s `devices["Pixel 7"]` project, already used by every other spec) — which the same page passes with `scrollWidth`/`innerWidth` matching exactly.

**A real concurrency bug found and fixed**: a first full-suite run at `--workers=2` had this file's tests all pass in isolation but flake once when run alongside every other spec. Root cause: `analytics.spec.ts` was using `dynamic-qr.spec.ts`'s own `authenticatedTest` export, which resolves to the exact same saved-session file for a given (user, project) pair. Both files run their own tests `mode: "serial"`, but nothing serializes one *file's* serial chain against a *different* file's — so two files sharing one session file could still race each other's Supabase refresh-token rotation (see `support/auth-storage-state.ts`'s header comment for the general mechanism; `dynamic-qr-customization.spec.ts` already has its own fix for the same class of problem via `customizationAuthenticatedTest`). Fixed the same way: a new `analyticsAuthenticatedTest` export (`support/dynamic-qr-fixture.ts`) with its own dedicated login added to `auth.setup.ts`, giving this file its own refresh-token chain instead of sharing `dynamic-qr.spec.ts`'s.

**A real, previously-failing test turned into an honest skip**: `auth.spec.ts`'s signup test would hard-fail whenever Supabase's free-tier signup-email rate limit was hit (a real, previously-documented environment condition since Sprint 6, indistinguishable from a real regression in CI output). It now detects that exact alert and calls `test.skip()` with a clear reason instead of asserting the success state.

**Re-ran the full suite at `--workers=2` after both fixes**: **58 passed, 2 skipped, 0 failed** (the 2 skips are the signup test on both projects, hitting the real rate limit) — confirming both fixes actually resolve their respective flakes rather than just relabeling them.
