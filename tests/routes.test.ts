import { describe, expect, it } from "vitest";
import { isAuthOnlyRoute, isProtectedRoute } from "@/constants/routes";

describe("isProtectedRoute", () => {
  it("matches the dashboard root and nested dashboard paths", () => {
    expect(isProtectedRoute("/dashboard")).toBe(true);
    expect(isProtectedRoute("/dashboard/qr-codes")).toBe(true);
    expect(isProtectedRoute("/dashboard/qr-codes/new")).toBe(true);
    expect(isProtectedRoute("/dashboard/settings")).toBe(true);
  });

  it("does not match public routes, including ones with 'dashboard' as a substring", () => {
    expect(isProtectedRoute("/")).toBe(false);
    expect(isProtectedRoute("/create")).toBe(false);
    expect(isProtectedRoute("/dashboardish")).toBe(false);
  });
});

describe("isAuthOnlyRoute", () => {
  it("matches login, signup, and forgot-password", () => {
    expect(isAuthOnlyRoute("/login")).toBe(true);
    expect(isAuthOnlyRoute("/signup")).toBe(true);
    expect(isAuthOnlyRoute("/forgot-password")).toBe(true);
  });

  it("does not match the reset-password or auth callback routes", () => {
    // Reset-password must stay reachable with an active recovery session,
    // and the callback route isn't user-facing.
    expect(isAuthOnlyRoute("/reset-password")).toBe(false);
    expect(isAuthOnlyRoute("/auth/callback")).toBe(false);
  });

  it("does not match protected or public routes", () => {
    expect(isAuthOnlyRoute("/dashboard")).toBe(false);
    expect(isAuthOnlyRoute("/")).toBe(false);
  });
});
