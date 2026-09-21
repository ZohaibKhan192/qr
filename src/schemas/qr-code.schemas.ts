import { z } from "zod";

/**
 * Mirrors the backend's `POST /v1/qr-codes` schema
 * (backend/src/modules/qr-codes/qr-codes.schemas.ts) for immediate form
 * feedback. The backend independently re-validates — this is UX only.
 */
export const createDynamicQrCodeSchema = z.object({
  name: z.string().trim().min(1, "Name your QR code.").max(120),
  destinationUrl: z.string().trim().min(1, "Enter a destination URL.").max(2048),
});

export type CreateDynamicQrCodeInput = z.infer<typeof createDynamicQrCodeSchema>;

export const updateQrCodeSchema = z
  .object({
    name: z.string().trim().min(1, "Name can't be empty.").max(120).optional(),
    destinationUrl: z.string().trim().min(1, "Enter a destination URL.").max(2048).optional(),
    status: z.enum(["active", "disabled"]).optional(),
  })
  .refine((value) => value.name !== undefined || value.destinationUrl !== undefined || value.status !== undefined, {
    error: "Change at least one field.",
  });

export type UpdateQrCodeInput = z.infer<typeof updateQrCodeSchema>;

/**
 * Mirrors the backend's `updateQrCustomizationSchema`
 * (backend/src/modules/qr-codes/qr-codes.schemas.ts). The customization UI
 * only ever produces values from color pickers/selects/sliders that are
 * already constrained to valid ranges, so this is mostly a typed pass-
 * through — the backend independently re-validates regardless.
 */
export const updateQrCustomizationSchema = z.object({
  foregroundColor: z.string().regex(/^#[0-9a-fA-F]{6}$/).optional(),
  backgroundColor: z.string().regex(/^#[0-9a-fA-F]{6}$/).optional(),
  dotsType: z.enum(["square", "dots", "rounded", "classy", "classy-rounded", "extra-rounded"]).optional(),
  cornersSquareType: z.enum(["square", "dot", "extra-rounded"]).optional(),
  cornersDotType: z.enum(["square", "dot"]).optional(),
  margin: z.number().int().min(0).max(100).optional(),
  errorCorrectionLevel: z.enum(["L", "M", "Q", "H"]).optional(),
  logoAssetId: z.string().uuid().nullable().optional(),
  logoSizeRatio: z.number().min(0.1).max(0.3).optional(),
  hideBackgroundDots: z.boolean().optional(),
});

export type UpdateQrCustomizationInput = z.infer<typeof updateQrCustomizationSchema>;
