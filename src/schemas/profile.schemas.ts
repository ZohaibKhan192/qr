import { z } from "zod";

/** Mirrors the backend's `PATCH /v1/me` schema (src/modules/users/users.schemas.ts). */
export const updateProfileSchema = z
  .object({
    displayName: z.string().trim().min(1, "Display name can't be empty.").max(120).optional(),
    avatarUrl: z.url("Enter a valid URL.").max(2048).nullable().optional(),
  })
  .refine((value) => value.displayName !== undefined || value.avatarUrl !== undefined, {
    error: "Change at least one field.",
  });

export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;
