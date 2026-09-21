import { describe, expect, it, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QRModeTabs } from "@/components/qr/qr-mode-tabs";

const push = vi.fn();
let currentSearchParams = new URLSearchParams();

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push }),
  usePathname: () => "/create",
  useSearchParams: () => currentSearchParams,
}));

beforeEach(() => {
  push.mockClear();
  currentSearchParams = new URLSearchParams();
});

describe("QRModeTabs", () => {
  it("defaults to the static tab when no mode is in the URL", () => {
    render(<QRModeTabs />);
    expect(screen.getByRole("tab", { name: /static/i })).toHaveAttribute("aria-selected", "true");
  });

  it("switches to dynamic mode in the URL when the Dynamic tab is selected", async () => {
    const user = userEvent.setup();
    render(<QRModeTabs />);

    await user.click(screen.getByRole("tab", { name: /dynamic/i }));

    expect(push).toHaveBeenCalledWith("/create?mode=dynamic", { scroll: false });
  });

  it("reflects dynamic mode from the URL as selected", () => {
    currentSearchParams = new URLSearchParams("mode=dynamic");
    render(<QRModeTabs />);
    expect(screen.getByRole("tab", { name: /dynamic/i })).toHaveAttribute("aria-selected", "true");
  });
});
