import { describe, expect, it } from "vitest";
import {
  loginSchema,
  signupSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
} from "@/schemas/auth.schemas";
import { updateProfileSchema } from "@/schemas/profile.schemas";
import { createDynamicQrCodeSchema, updateQrCodeSchema } from "@/schemas/qr-code.schemas";

describe("loginSchema", () => {
  it("accepts a well-formed email and non-empty password", () => {
    const result = loginSchema.safeParse({ email: "user@example.com", password: "anything" });
    expect(result.success).toBe(true);
  });

  it("rejects a malformed email", () => {
    const result = loginSchema.safeParse({ email: "not-an-email", password: "anything" });
    expect(result.success).toBe(false);
  });

  it("rejects an empty password", () => {
    const result = loginSchema.safeParse({ email: "user@example.com", password: "" });
    expect(result.success).toBe(false);
  });
});

describe("signupSchema", () => {
  it("rejects a password shorter than 8 characters", () => {
    const result = signupSchema.safeParse({ email: "user@example.com", password: "short1" });
    expect(result.success).toBe(false);
  });

  it("accepts a valid email and an 8+ character password", () => {
    const result = signupSchema.safeParse({ email: "user@example.com", password: "longenough" });
    expect(result.success).toBe(true);
  });
});

describe("forgotPasswordSchema", () => {
  it("requires a valid email", () => {
    expect(forgotPasswordSchema.safeParse({ email: "user@example.com" }).success).toBe(true);
    expect(forgotPasswordSchema.safeParse({ email: "nope" }).success).toBe(false);
  });
});

describe("resetPasswordSchema", () => {
  it("rejects mismatched password confirmation", () => {
    const result = resetPasswordSchema.safeParse({
      password: "longenough1",
      confirmPassword: "different1",
    });
    expect(result.success).toBe(false);
  });

  it("accepts matching passwords", () => {
    const result = resetPasswordSchema.safeParse({
      password: "longenough1",
      confirmPassword: "longenough1",
    });
    expect(result.success).toBe(true);
  });
});

describe("updateProfileSchema", () => {
  it("rejects a body with neither field set", () => {
    expect(updateProfileSchema.safeParse({}).success).toBe(false);
  });

  it("accepts a displayName-only update", () => {
    expect(updateProfileSchema.safeParse({ displayName: "Jane" }).success).toBe(true);
  });

  it("accepts clearing avatarUrl via null", () => {
    expect(updateProfileSchema.safeParse({ avatarUrl: null }).success).toBe(true);
  });

  it("rejects a malformed avatarUrl", () => {
    expect(updateProfileSchema.safeParse({ avatarUrl: "not-a-url" }).success).toBe(false);
  });

  it("rejects an empty displayName", () => {
    expect(updateProfileSchema.safeParse({ displayName: "" }).success).toBe(false);
  });
});

describe("createDynamicQrCodeSchema", () => {
  it("requires both name and destinationUrl", () => {
    expect(createDynamicQrCodeSchema.safeParse({}).success).toBe(false);
    expect(createDynamicQrCodeSchema.safeParse({ name: "My Site" }).success).toBe(false);
    expect(
      createDynamicQrCodeSchema.safeParse({ name: "My Site", destinationUrl: "https://example.com" })
        .success,
    ).toBe(true);
  });

  it("rejects an empty name", () => {
    expect(
      createDynamicQrCodeSchema.safeParse({ name: "", destinationUrl: "https://example.com" }).success,
    ).toBe(false);
  });
});

describe("updateQrCodeSchema", () => {
  it("rejects an empty patch", () => {
    expect(updateQrCodeSchema.safeParse({}).success).toBe(false);
  });

  it("accepts a status-only patch", () => {
    expect(updateQrCodeSchema.safeParse({ status: "disabled" }).success).toBe(true);
  });

  it("rejects an invalid status value", () => {
    expect(updateQrCodeSchema.safeParse({ status: "archived" }).success).toBe(false);
  });
});
