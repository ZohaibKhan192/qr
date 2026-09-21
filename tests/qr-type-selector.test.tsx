import { describe, expect, it, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QRTypeSelector } from "@/components/qr/qr-type-selector";
import { QR_TYPES } from "@/constants/qr-types";

const push = vi.fn();

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push }),
  usePathname: () => "/create",
  useSearchParams: () => new URLSearchParams(),
}));

beforeEach(() => {
  push.mockClear();
});

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

describe("QRTypeSelector", () => {
  it("renders every supported QR type as a radio option", () => {
    render(<QRTypeSelector />);

    for (const type of QR_TYPES) {
      expect(
        screen.getByRole("radio", { name: new RegExp(escapeRegExp(type.label)) }),
      ).toBeInTheDocument();
    }
  });

  it("navigates with the selected type in the URL when a type is chosen", async () => {
    const user = userEvent.setup();
    render(<QRTypeSelector />);

    await user.click(screen.getByRole("radio", { name: /website url/i }));

    expect(push).toHaveBeenCalledWith("/create?type=url", { scroll: false });
  });

  it("marks none of the options as checked when no type is selected", () => {
    render(<QRTypeSelector />);
    const radios = screen.getAllByRole("radio");
    expect(radios.every((radio) => radio.getAttribute("aria-checked") === "false")).toBe(true);
  });
});
