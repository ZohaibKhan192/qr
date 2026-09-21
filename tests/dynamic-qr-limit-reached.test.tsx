import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { DynamicQrLimitReached } from "@/components/qr/dynamic-qr-limit-reached";

describe("DynamicQrLimitReached", () => {
  it("states the exact limit and offers a real next step, not a fake upgrade button", () => {
    render(<DynamicQrLimitReached limit={10} />);

    expect(screen.getByText(/reached your free limit of 10 dynamic qr codes/i)).toBeInTheDocument();
    expect(screen.getByText(/disable or delete/i)).toBeInTheDocument();
    const manage = screen.getByRole("button", { name: /manage your qr codes/i });
    expect(manage.getAttribute("href")).toBe("/dashboard/qr-codes");
  });
});
