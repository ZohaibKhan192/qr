import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { DynamicQrAuthGate } from "@/components/qr/dynamic-qr-auth-gate";

describe("DynamicQrAuthGate", () => {
  it("explains why an account is required and offers both sign in and create account", () => {
    render(<DynamicQrAuthGate nextPath="/create?mode=dynamic" />);

    expect(screen.getByText(/require an account/i)).toBeInTheDocument();
    // Button rendered as a Link (`render={<Link .../>}`) keeps button
    // semantics (`role="button"`), not "link" — see button.tsx's
    // `nativeButton` handling.
    expect(screen.getByRole("button", { name: /sign in/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /create account/i })).toBeInTheDocument();
  });

  it("carries the current path through to the sign-in link so the visitor returns to it", () => {
    render(<DynamicQrAuthGate nextPath="/create?mode=dynamic" />);

    const signIn = screen.getByRole("button", { name: /sign in/i });
    expect(signIn.getAttribute("href")).toBe(
      `/login?next=${encodeURIComponent("/create?mode=dynamic")}`,
    );
  });
});
