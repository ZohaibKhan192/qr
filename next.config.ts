import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Fully static: `next build` emits plain HTML/CSS/JS into `out/`, which any
  // free static host (Cloudflare Pages, Netlify, GitHub Pages) can serve.
  // There is no server, database, or API to pay for.
  output: "export",
  images: { unoptimized: true },
};

export default nextConfig;
