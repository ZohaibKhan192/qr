import { z } from "zod";

/**
 * Centralized, validated access to the frontend's public configuration.
 *
 * Next.js only inlines `process.env.NEXT_PUBLIC_*` references that are
 * written literally (not accessed dynamically/through a loop), so each
 * variable is referenced by its full name below — this file is safe to
 * import from both Server and Client Components.
 *
 * Only `NEXT_PUBLIC_`-prefixed values belong here. Never add a backend or
 * R2 secret to this module or to any `NEXT_PUBLIC_*` variable.
 */
const publicEnvSchema = z.object({
  NEXT_PUBLIC_APP_URL: z.url(),
  NEXT_PUBLIC_SUPABASE_URL: z.url(),
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: z.string().min(1),
  NEXT_PUBLIC_API_URL: z.url(),
});

const parsed = publicEnvSchema.safeParse({
  NEXT_PUBLIC_APP_URL: process.env.NEXT_PUBLIC_APP_URL,
  NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY:
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
  NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL,
});

if (!parsed.success) {
  console.error(
    "Invalid public environment configuration:",
    z.treeifyError(parsed.error),
  );
  throw new Error("Invalid public environment configuration");
}

export const env = parsed.data;
