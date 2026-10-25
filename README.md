# QRForge Frontend

A free, ad-supported QR code generator. It's a **fully static** Next.js site: QR codes are generated entirely in the visitor's browser, and there's no backend, database, account system, or paid service behind it. It costs nothing to host.

> "QRForge" is a placeholder name. To rename the product, edit `src/config/site.ts` (plus `src/app/favicon.ico`).

## What it does

- 9 QR types: Website URL, plain text, Wi-Fi, contact (vCard), email, phone, SMS, WhatsApp, location
- Styling: color palettes, custom code/background/corner-eye colors, dot pattern, eye frame and center shapes, margin, error correction
- Logo upload (validated and kept on the device, never uploaded), with error correction raised automatically while a logo is present
- Scan-safety: live contrast check that warns about low-contrast or inverted color choices
- Export: PNG at 512/1024/2048 px, vector SVG, or copy to clipboard. Every export is re-rendered at the chosen size, so it isn't an upscaled preview.
- Light and dark mode (follows the system setting, with a toggle in the header)
- Content: per-type guides (`/qr/[type]`), FAQ, privacy policy, and terms
- Google AdSense placements (see below)

Codes never expire, because the content is encoded directly into the pattern. Nothing routes through a server.

## Requirements

- Node.js >= 20.9
- npm

## Develop

```bash
npm install
cp .env.example .env.local   # optional: every value has a default or is optional
npm run dev                  # http://localhost:3000
```

## Scripts

| Script | What it does |
|---|---|
| `npm run dev` | Dev server |
| `npm run build` | Static export into `out/` |
| `npm run lint` | ESLint |
| `npm run typecheck` | `tsc --noEmit` (run `build` or `dev` once first so Next generates its route types) |
| `npm test` | Vitest unit tests (payload builders, logo safety/validation, contrast, type selector) |
| `npm run test:e2e` | Playwright against a dev server on :3100, desktop and Pixel 7 |

## Deploying for free

`next.config.ts` sets `output: "export"`, so `npm run build` writes plain HTML/CSS/JS to `out/`. Any static host can serve it.

**Recommended: Cloudflare Pages** (free, unlimited bandwidth, commercial use allowed):

1. Push the repo to GitHub, then go to Cloudflare dashboard -> Workers & Pages -> Create -> Pages -> connect the repo.
2. Root directory `frontend`, build command `npm run build`, output directory `out`.
3. Add the environment variables from `.env.example` (at least `NEXT_PUBLIC_APP_URL`).

Netlify and GitHub Pages also work. Avoid Vercel's free *Hobby* plan for this site: Hobby is limited to non-commercial use, and running ads counts as commercial.

Because the site is static, any env var change needs a rebuild/redeploy to take effect.

## Google AdSense

Ad code lives in three places:

- `src/config/ads.ts`: the placements and their slot ids (read from env)
- `src/components/ads/ad-slot.tsx`: renders one responsive unit, reserves its height up front to avoid layout shift, and re-initialises on client-side navigation
- `src/app/layout.tsx`: loads `adsbygoogle.js` and adds the `google-adsense-account` verification meta tag, only when a client id is set

`src/app/ads.txt/route.ts` emits `/ads.txt` from `NEXT_PUBLIC_ADSENSE_CLIENT_ID` at build time.

| Placement | Where |
|---|---|
| `home-top` | Homepage, directly below the generator |
| `home-middle` | Homepage, between "use cases" and the FAQ |
| `create` | `/create`, below the generator |
| `content` | Guide pages (sidebar rectangle), guide index, FAQ |

Ads are deliberately kept away from the download buttons. AdSense policy forbids layouts that invite accidental clicks, so keep that spacing if you move things.

Until the env vars are set, each slot shows a dashed placeholder in `npm run dev` and renders **nothing** in production, so the live site never shows empty boxes while you wait for approval.

### Getting approved

1. Deploy the site on your own domain, with `NEXT_PUBLIC_APP_URL` set to it.
2. Replace `contactEmail` in `src/config/site.ts` with a real inbox. The privacy and terms pages show it.
3. Sign up at adsense.google.com and add the site. Set `NEXT_PUBLIC_ADSENSE_CLIENT_ID` and redeploy, which publishes the verification meta tag and `/ads.txt`.
4. After approval, create one display ad unit per placement, put their slot ids in the `NEXT_PUBLIC_ADSENSE_SLOT_*` vars, and redeploy.
5. **Consent (EEA/UK/Switzerland):** Google requires a certified consent banner for these visitors. Turn on AdSense -> Privacy & messaging -> European regulations message. It's free and needs no code change. The privacy page already discloses advertising cookies and links to Google's opt-out pages.

## Layout

```text
src/
  app/
    (marketing)/          every page: home, create, qr guides, faq, privacy, terms
    ads.txt/route.ts      static ads.txt
    layout.tsx            fonts, theme, AdSense script
    not-found.tsx         404
    globals.css           "Ink & Mint" design tokens (light + dark)
  config/
    site.ts               brand name, URL, nav
    ads.ts                AdSense placements
  components/
    ads/                  AdSlot
    layout/               header, footer, mobile nav, logo, theme toggle
    marketing/            homepage sections, page header, legal page shell, decorative QR art
    qr/                   the generator: creator, type selector, content form, design panel, preview
    ui/                   shadcn/Base UI primitives
  content/                guide and FAQ copy as typed data
  lib/qr/                 payload builders, customization defaults/presets, logo safety, contrast
  hooks/use-qr-code.ts    qr-code-styling lifecycle and high-res export
```

## Design system

"Ink & Mint" tokens are defined in `src/app/globals.css`:

| Token | Role |
|---|---|
| `--ink` | Deep blue-green, used for the hero and page-header bands and the footer (dark in both themes) |
| `--brand-accent` | Mint green, the primary action color |
| `--brand-highlight` | Electric lime, used sparingly for highlights on ink |
| `--background` / `--card` | Mint-tinted white, or deep ink in dark mode |

Fonts: Bricolage Grotesque for headings, Figtree for body text. Utilities: `bg-dots` (QR-module dot grid), `shadow-soft`, `animate-float` (respects `prefers-reduced-motion`).
